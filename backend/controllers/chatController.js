const Chat = require('../models/Chat');
const Summary = require('../models/Summary');
const aiSummaryService = require('../services/aiSummaryService');

/**
 * @desc    Ask a question about a specific document summary
 * @route   POST /api/chats
 * @access  Private
 */
const askQuestion = async (req, res) => {
  try {
    const { summaryId, question } = req.body;

    if (!summaryId || !question || question.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide a valid summaryId and question.' });
    }

    // 1. Confirm summary exists and belongs to this user
    const summary = await Summary.findOne({ _id: summaryId, userId: req.user._id });
    if (!summary) {
      return res.status(404).json({ success: false, message: 'Source summary not found or access denied.' });
    }

    // 2. Fetch past conversation history for this document to supply conversational context
    const previousChats = await Chat.find({ summaryId, userId: req.user._id })
      .sort({ createdAt: 1 })
      .limit(10); // feed last 10 dialogs for context conservation

    // 3. Invoke QA service
    const answer = await aiSummaryService.askAboutSummary(
      summary.originalContent,
      summary.summaryText,
      question,
      previousChats
    );

    // 4. Save QA entry in Database
    const newChat = await Chat.create({
      userId: req.user._id,
      summaryId,
      question,
      answer,
    });

    return res.status(201).json({
      success: true,
      data: newChat,
    });
  } catch (error) {
    console.error('QA Chat Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error processing chat request.' });
  }
};

/**
 * @desc    Get chat logs for a specific document summary
 * @route   GET /api/chats/:summaryId
 * @access  Private
 */
const getChatHistory = async (req, res) => {
  try {
    const { summaryId } = req.params;

    // Confirm parent document exists
    const summaryExists = await Summary.exists({ _id: summaryId, userId: req.user._id });
    if (!summaryExists) {
      return res.status(404).json({ success: false, message: 'Source summary not found or access denied.' });
    }

    const chats = await Chat.find({ summaryId, userId: req.user._id }).sort({ createdAt: 1 });

    return res.json({
      success: true,
      count: chats.length,
      data: chats,
    });
  } catch (error) {
    console.error('Get Chat History Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error retrieving chat history.' });
  }
};

module.exports = {
  askQuestion,
  getChatHistory,
};
