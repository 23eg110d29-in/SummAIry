const Summary = require('../models/Summary');
const Chat = require('../models/Chat');
const aiSummaryService = require('../services/aiSummaryService');
const scraperService = require('../services/scraperService');
const pdfService = require('../services/pdfService');
const { validationResult } = require('express-validator');
const { getSummaryDisplayText } = require('../utils/normalizeAiSummary');
const { handleControllerError } = require('../utils/apiErrors');

const VALID_SUMMARY_TYPES = ['short', 'detailed', 'bullets', 'executive', 'academic', 'meeting'];
const MIN_CONTENT_LENGTH = 50;
const MAX_STORED_CONTENT = 100000;

/** Truncate very large documents for MongoDB storage */
const prepareContentForStorage = (text) => {
  if (!text || text.length <= MAX_STORED_CONTENT) return text;
  return (
    text.substring(0, MAX_STORED_CONTENT) +
    '\n\n[Document truncated for storage — full text was used for AI analysis]'
  );
};

/**
 * @desc    Generate a new content summary
 * @route   POST /api/summaries
 * @access  Private
 */
const createSummary = async (req, res) => {
  try {
    const { inputType, summaryType = 'detailed', content, url } = req.body;
    let textToSummarize = '';
    let docTitle = 'Untitled Summary';

    // 1. Resolve content based on input type
    if (inputType === 'text') {
      if (!content || content.trim().length < 50) {
        return res.status(400).json({ success: false, message: 'Please provide text content of at least 50 characters.' });
      }
      textToSummarize = content;
      // Auto-extract first few words as a temporary title
      docTitle = content.split(' ').slice(0, 5).join(' ') + '...';
    } else if (inputType === 'url') {
      if (!url) {
        return res.status(400).json({ success: false, message: 'Please provide a valid URL.' });
      }
      const scraped = await scraperService.scrapeUrl(url);
      textToSummarize = scraped.content;
      docTitle = scraped.title;
    } else if (inputType === 'file') {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file received. Please upload a PDF, TXT, or DOCX file.',
        });
      }
      textToSummarize = await pdfService.extractText(req.file);
      docTitle = req.file.originalname;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid input type. Use text, url, or file upload.',
      });
    }

    if (!textToSummarize || textToSummarize.trim().length < MIN_CONTENT_LENGTH) {
      return res.status(400).json({
        success: false,
        message:
          'Not enough readable text in this document (minimum 50 characters). Scanned PDFs without OCR are not supported.',
      });
    }

    if (!VALID_SUMMARY_TYPES.includes(summaryType)) {
      return res.status(400).json({ success: false, message: 'Invalid summary type.' });
    }

    // 2. Run AI Engine — response is normalized before save
    const aiResult = await aiSummaryService.generateSummary(textToSummarize);

    docTitle = aiResult.title || docTitle;

    const activeSummaryText = (
      aiResult.summaryTextByType[summaryType] ||
      aiResult.summaryTextByType.detailed ||
      getSummaryDisplayText(aiResult.summaryFormats, summaryType)
    ).trim();

    if (!activeSummaryText) {
      return res.status(500).json({
        success: false,
        message: 'AI returned empty summary content. Please try again.',
      });
    }

    // 3. Save Summary details to database
    const summary = await Summary.create({
      userId: req.user._id,
      title: docTitle,
      originalContent: prepareContentForStorage(textToSummarize),
      summaryType,
      summaryText: activeSummaryText,
      summaryFormats: aiResult.summaryFormats,
      keywords: aiResult.keywords,
      mainTopics: aiResult.mainTopics,
      actionableInsights: aiResult.actionableInsights,
      sentiment: aiResult.sentiment,
      readingTime: aiResult.readingTime,
    });

    const optimization = aiResult.meta || null;

    return res.status(201).json({
      success: true,
      message: optimization?.message || 'Summary created successfully',
      optimization,
      data: summary,
    });
  } catch (error) {
    return handleControllerError(res, error, 'Create Summary');
  }
};

/**
 * @desc    Get user summary history with search capability
 * @route   GET /api/summaries
 * @access  Private
 */
const getSummaries = async (req, res) => {
  try {
    const { search, type } = req.query;
    let query = { userId: req.user._id };

    // Apply text search if query is supplied
    if (search) {
      query.$text = { $search: search };
    }

    // Apply filter by summary type if provided
    if (type && ['short', 'detailed', 'bullets', 'executive', 'academic', 'meeting'].includes(type)) {
      query.summaryType = type;
    }

    // Retrieve summaries, newest first
    // If text search, sort by text score relevance
    let summaries;
    if (search) {
      summaries = await Summary.find(query, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
        .select('-originalContent'); // exclude large original content for lighter payload in lists
    } else {
      summaries = await Summary.find(query)
        .sort({ createdAt: -1 })
        .select('-originalContent');
    }

    return res.json({
      success: true,
      count: summaries.length,
      data: summaries,
    });
  } catch (error) {
    console.error('Get Summaries Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error retrieving summaries' });
  }
};

/**
 * @desc    Get a single summary details by ID
 * @route   GET /api/summaries/:id
 * @access  Private
 */
const getSummaryById = async (req, res) => {
  try {
    const summary = await Summary.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!summary) {
      return res.status(404).json({ success: false, message: 'Summary not found' });
    }

    return res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error('Get Summary By ID Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error retrieving summary details' });
  }
};

/**
 * @desc    Toggle/Change summary type for a saved summary (re-uses pre-calculated summaries)
 * @route   PUT /api/summaries/:id/type
 * @access  Private
 */
const changeSummaryType = async (req, res) => {
  try {
    const { summaryType } = req.body;

    if (!VALID_SUMMARY_TYPES.includes(summaryType)) {
      return res.status(400).json({ success: false, message: 'Invalid summary type' });
    }

    const summary = await Summary.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!summary) {
      return res.status(404).json({ success: false, message: 'Summary not found' });
    }

    summary.summaryType = summaryType;
    summary.summaryText = getSummaryDisplayText(summary.summaryFormats, summaryType);

    if (!summary.summaryText?.trim()) {
      return res.status(400).json({
        success: false,
        message: `No content available for "${summaryType}" format.`,
      });
    }

    await summary.save();

    return res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    return handleControllerError(res, error, 'Change Summary Type');
  }
};

/**
 * @desc    Delete a summary and its chats
 * @route   DELETE /api/summaries/:id
 * @access  Private
 */
const deleteSummary = async (req, res) => {
  try {
    const summary = await Summary.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!summary) {
      return res.status(404).json({ success: false, message: 'Summary not found' });
    }

    // Also delete any chats relating to this summary
    await Chat.deleteMany({ summaryId: req.params.id, userId: req.user._id });

    return res.json({
      success: true,
      message: 'Summary and associated chat logs deleted successfully',
    });
  } catch (error) {
    console.error('Delete Summary Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error deleting summary' });
  }
};

/**
 * @desc    Get dashboard analytics metrics
 * @route   GET /api/summaries/analytics/dashboard
 * @access  Private
 */
const getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Basic sums & averages
    const stats = await Summary.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: null,
          totalSummaries: { $sum: 1 },
          totalOriginalReadingTime: { $sum: '$readingTime.original' },
          totalSummaryReadingTime: { $sum: '$readingTime.summary' },
          avgOriginalReadingTime: { $avg: '$readingTime.original' },
          avgSummaryReadingTime: { $avg: '$readingTime.summary' },
          avgReduction: { $avg: '$readingTime.reduction' },
        },
      },
    ]);

    const primaryStats = stats[0] || {
      totalSummaries: 0,
      totalOriginalReadingTime: 0,
      totalSummaryReadingTime: 0,
      avgOriginalReadingTime: 0,
      avgSummaryReadingTime: 0,
      avgReduction: 0,
    };

    // 2. Summary types distribution
    const typeDistribution = await Summary.aggregate([
      { $match: { userId: userId } },
      { $group: { _id: '$summaryType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // 3. User activity over the last 30 days
    const activity = await Summary.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]);

    // 4. Sentiment distribution
    const sentimentDistribution = await Summary.aggregate([
      { $match: { userId: userId } },
      { $group: { _id: '$sentiment.label', count: { $sum: 1 } } },
    ]);

    return res.json({
      success: true,
      data: {
        totalSummaries: primaryStats.totalSummaries,
        timeSavedMinutes: Math.max(0, Math.round(primaryStats.totalOriginalReadingTime - primaryStats.totalSummaryReadingTime)),
        avgOriginalTime: Math.round((primaryStats.avgOriginalReadingTime || 0) * 10) / 10,
        avgSummaryTime: Math.round((primaryStats.avgSummaryReadingTime || 0) * 10) / 10,
        avgReductionPercentage: Math.round(primaryStats.avgReduction || 0),
        typeDistribution,
        activityTimeline: activity,
        sentimentDistribution,
      },
    });
  } catch (error) {
    console.error('Analytics Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error compiling dashboard analytics' });
  }
};

module.exports = {
  createSummary,
  getSummaries,
  getSummaryById,
  changeSummaryType,
  deleteSummary,
  getAnalytics,
};
