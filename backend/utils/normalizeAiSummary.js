/**
 * Normalizes raw AI JSON into shapes safe for Mongoose Summary schema.
 * Handles bullets as array OR string; coerces other text fields to strings.
 */

const TEXT_FORMAT_KEYS = ['short', 'detailed', 'executive', 'academic', 'meeting'];

/** Coerce any value to a non-empty string for text summary fields */
const toTextField = (value, fallback = '') => {
  if (value === null || value === undefined) return fallback;
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : String(item)))
      .filter(Boolean)
      .join('\n');
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value).trim() || fallback;
};

/** Coerce bullets to string array */
const toBulletsArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object' && item.text) return String(item.text).trim();
        return String(item).trim();
      })
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line.replace(/^[-*•]\s*/, ''));
  }
  return [];
};

/** Format bullets array as display text for summaryText */
const bulletsToDisplayText = (bullets) => {
  if (!bullets.length) return 'No bullet highlights generated.';
  return bullets.map((b) => (b.startsWith('-') ? b : `- ${b}`)).join('\n');
};

const toStringArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value.split(/[,;]\s*/).map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

const normalizeSentiment = (sentiment) => {
  const fallback = {
    label: 'Neutral',
    score: 50,
    explanation: 'Sentiment could not be determined from the content.',
  };
  if (!sentiment || typeof sentiment !== 'object') return fallback;

  let label = sentiment.label || fallback.label;
  if (!['Positive', 'Neutral', 'Negative'].includes(label)) {
    label = 'Neutral';
  }

  let score = Number(sentiment.score);
  if (Number.isNaN(score)) score = fallback.score;
  score = Math.min(100, Math.max(0, Math.round(score)));

  return {
    label,
    score,
    explanation: toTextField(sentiment.explanation, fallback.explanation),
  };
};

/**
 * @param {Object} raw - Parsed AI JSON
 * @returns {{ summaryFormats, summaryTextByType, title, keywords, mainTopics, actionableInsights, sentiment }}
 */
const normalizeAiSummary = (raw) => {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid AI response: expected a JSON object.');
  }

  const bullets = toBulletsArray(raw.bullets);

  const summaryFormats = {
    short: toTextField(raw.short, 'Summary unavailable.'),
    detailed: toTextField(raw.detailed, 'Summary unavailable.'),
    bullets,
    executive: toTextField(raw.executive, 'Summary unavailable.'),
    academic: toTextField(raw.academic, 'Summary unavailable.'),
    meeting: toTextField(raw.meeting, 'Summary unavailable.'),
  };

  const summaryTextByType = {
    short: summaryFormats.short,
    detailed: summaryFormats.detailed,
    bullets: bulletsToDisplayText(bullets),
    executive: summaryFormats.executive,
    academic: summaryFormats.academic,
    meeting: summaryFormats.meeting,
  };

  return {
    title: toTextField(raw.title, 'Untitled Summary'),
    summaryFormats,
    summaryTextByType,
    keywords: toStringArray(raw.keywords),
    mainTopics: toStringArray(raw.mainTopics),
    actionableInsights: toStringArray(raw.actionableInsights),
    sentiment: normalizeSentiment(raw.sentiment),
  };
};

/** Resolve display string for active summary type */
const getSummaryDisplayText = (summaryFormats, summaryType) => {
  if (!summaryFormats) return '';
  if (summaryType === 'bullets') {
    const bullets = summaryFormats.bullets;
    if (Array.isArray(bullets)) return bulletsToDisplayText(bullets);
    return bulletsToDisplayText(toBulletsArray(bullets));
  }
  return toTextField(summaryFormats[summaryType], '');
};

module.exports = {
  normalizeAiSummary,
  getSummaryDisplayText,
  bulletsToDisplayText,
  toBulletsArray,
  toTextField,
};
