const {
  AI_INPUT_MAX_CHARS,
  CHUNK_SIZE,
  CHUNK_THRESHOLD,
  MAX_SOURCE_FOR_CHUNKING,
} = require('../config/aiLimits');

/**
 * Split text into fixed-size chunks for sequential AI summarization.
 */
function chunkText(text, chunkSize = CHUNK_SIZE) {
  const clean = String(text || '').trim();
  if (!clean) return [];

  const chunks = [];
  for (let i = 0; i < clean.length; i += chunkSize) {
    const piece = clean.slice(i, i + chunkSize).trim();
    if (piece.length > 0) chunks.push(piece);
  }
  return chunks;
}

/**
 * Normalize whitespace and optionally cap length.
 */
function limitText(text, maxChars = AI_INPUT_MAX_CHARS) {
  const clean = String(text || '')
    .replace(/\s+/g, ' ')
    .trim();

  if (clean.length <= maxChars) {
    return { text: clean, wasTruncated: false, originalLength: clean.length };
  }

  return {
    text: clean.slice(0, maxChars),
    wasTruncated: true,
    originalLength: clean.length,
  };
}

/**
 * Prepare raw content for the summarization pipeline.
 */
function prepareContentForSummarization(rawText) {
  const originalLength = String(rawText || '').length;
  const normalized = String(rawText || '')
    .replace(/\s+/g, ' ')
    .trim();

  const needsOptimization = normalized.length > CHUNK_THRESHOLD;

  return {
    originalLength,
    normalized,
    needsOptimization,
    optimizationMessage: needsOptimization
      ? 'Content too large, optimizing automatically...'
      : null,
    /** Text fed into single-pass or chunk-merge step */
    sourceForProcessing: normalized.slice(0, MAX_SOURCE_FOR_CHUNKING),
    shouldChunk: normalized.length > CHUNK_THRESHOLD,
  };
}

module.exports = {
  chunkText,
  limitText,
  prepareContentForSummarization,
  AI_INPUT_MAX_CHARS,
};
