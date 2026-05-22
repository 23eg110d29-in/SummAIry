const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { MAX_SOURCE_FOR_CHUNKING } = require('../config/aiLimits');

/**
 * Truncate text if it exceeds the AI pipeline's maximum input size.
 * @param {string} text
 * @returns {string}
 */
const truncateIfNeeded = (text) => {
  if (text.length > MAX_SOURCE_FOR_CHUNKING) {
    console.log(
      `[extract] Trimming extracted text ${text.length} → ${MAX_SOURCE_FOR_CHUNKING} for AI pipeline`
    );
    return (
      text.slice(0, MAX_SOURCE_FOR_CHUNKING) +
      '\n\n[Document truncated for AI processing — summarization uses the beginning of the file]'
    );
  }
  return text;
};

/**
 * Extracts plain text from an uploaded file (PDF, TXT, or DOCX)
 * @param {Object} file - Express Multer file object (memoryStorage buffer)
 * @returns {Promise<string>} - Extracted text content
 */
const extractText = async (file) => {
  if (!file) {
    throw new Error('No file provided for text extraction.');
  }

  const mimeType = file.mimetype;
  const originalName = file.originalname.toLowerCase();

  try {
    // --- PDF ---
    if (mimeType === 'application/pdf' || originalName.endsWith('.pdf')) {
      const data = await pdfParse(file.buffer);
      if (!data.text || data.text.trim().length === 0) {
        throw new Error(
          'The PDF file appears to be empty or contains scanned images (OCR not supported).'
        );
      }
      return truncateIfNeeded(data.text.trim());
    }

    // --- DOCX ---
    if (
      mimeType ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      originalName.endsWith('.docx')
    ) {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      const text = result.value?.trim();
      if (!text) {
        throw new Error('The DOCX file appears to be empty or unreadable.');
      }
      return truncateIfNeeded(text);
    }

    // --- TXT ---
    if (mimeType === 'text/plain' || originalName.endsWith('.txt')) {
      const text = file.buffer.toString('utf-8');
      if (!text.trim()) {
        throw new Error('The TXT file is empty.');
      }
      return truncateIfNeeded(text.trim());
    }

    throw new Error(
      'Unsupported file type. Only PDF, TXT, and DOCX are supported.'
    );
  } catch (error) {
    console.error('File extraction error:', error.message);
    throw new Error(`Failed to extract text from file: ${error.message}`);
  }
};

module.exports = { extractText };
