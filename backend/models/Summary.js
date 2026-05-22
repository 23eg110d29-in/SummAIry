const mongoose = require('mongoose');

const SummarySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    originalContent: {
      type: String,
      required: true,
    },
    summaryType: {
      type: String,
      required: true,
      enum: ['short', 'detailed', 'bullets', 'executive', 'academic', 'meeting'],
      default: 'detailed',
    },
    summaryText: {
      type: String,
      required: true,
    },
    summaryFormats: {
      short: {
        type: String,
        default: '',
      },
      detailed: {
        type: String,
        default: '',
      },
      bullets: {
        type: [String],
        default: [],
      },
      executive: {
        type: String,
        default: '',
      },
      academic: {
        type: String,
        default: '',
      },
      meeting: {
        type: String,
        default: '',
      },
    },
    keywords: {
      type: [String],
      default: [],
    },
    mainTopics: {
      type: [String],
      default: [],
    },
    actionableInsights: {
      type: [String],
      default: [],
    },
    sentiment: {
      label: {
        type: String,
        required: true,
        enum: ['Positive', 'Neutral', 'Negative'],
        default: 'Neutral',
      },
      score: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
        default: 50,
      },
      explanation: {
        type: String,
        required: true,
        default: '',
      },
    },
    readingTime: {
      original: {
        type: Number,
        required: true,
      },
      summary: {
        type: Number,
        required: true,
      },
      reduction: {
        type: Number,
        required: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

SummarySchema.index({ title: 'text', originalContent: 'text', summaryText: 'text' });

module.exports = mongoose.model('Summary', SummarySchema);
