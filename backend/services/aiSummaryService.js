const groqModel = require('../config/groq');
const { SystemMessage, HumanMessage } = require('@langchain/core/messages');
const { normalizeAiSummary } = require('../utils/normalizeAiSummary');
const {
  chunkText,
  limitText,
  prepareContentForSummarization,
} = require('../utils/textChunker');
const {
  AI_INPUT_MAX_CHARS,
  CHUNK_SIZE,
  CHUNK_MAX_TOKENS,
  FINAL_MAX_TOKENS,
  GROQ_RETRY_ATTEMPTS,
} = require('../config/aiLimits');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isGroqSizeError = (err) => {
  const msg = String(err?.message || err || '').toLowerCase();
  return (
    msg.includes('too large') ||
    msg.includes('token') ||
    msg.includes('context length') ||
    msg.includes('maximum context')
  );
};

/**
 * Invoke Groq with one automatic retry on failure.
 */
const invokeGroqWithRetry = async (messages, options = {}) => {
  const maxRetries = options.maxRetries ?? GROQ_RETRY_ATTEMPTS;
  const invokeOptions = {
    max_tokens: options.maxTokens ?? FINAL_MAX_TOKENS,
    temperature: options.temperature ?? 0.3,
  };

  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await groqModel.invoke(messages, invokeOptions);
    } catch (error) {
      lastError = error;
      console.error(`Groq invoke attempt ${attempt + 1} failed:`, error.message);

      if (attempt < maxRetries) {
        await sleep(1200);
        continue;
      }
    }
  }

  const friendly = new Error(
    'Our AI service is temporarily unavailable. Please try again in a moment.'
  );
  friendly.statusCode = lastError?.status || 502;
  friendly.cause = lastError;
  throw friendly;
};

const calculateReadingTimeMinutes = (text) => {
  if (!text) return 0;
  const wordCount = text.trim().split(/\s+/).length;
  const minutes = wordCount / 200;
  return Math.max(1, Math.round(minutes * 10) / 10);
};

const parseJsonFromModel = (responseText) => {
  const cleanJson = responseText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleanJson);
};

const CHUNK_SYSTEM_PROMPT = `You summarize one segment of a longer document.
Reply with plain text only (3-5 sentences). No JSON, no markdown fences.
Capture only the most important facts from this segment.`;

/**
 * Summarize a single text chunk (small Groq request).
 */
const summarizeChunk = async (chunkTextContent, index, total) => {
  const safeChunk = chunkTextContent.slice(0, CHUNK_SIZE + 100);

  const response = await invokeGroqWithRetry(
    [
      new SystemMessage(CHUNK_SYSTEM_PROMPT),
      new HumanMessage(
        `Segment ${index + 1} of ${total}:\n\n${safeChunk}`
      ),
    ],
    { maxTokens: CHUNK_MAX_TOKENS, maxRetries: GROQ_RETRY_ATTEMPTS }
  );

  return String(response.content || '').trim();
};

/**
 * Merge chunk summaries into one capped string for the final JSON pass.
 */
const mergeChunkSummaries = (chunkSummaries) => {
  const combined = chunkSummaries.filter(Boolean).join('\n\n');
  const cleanText = combined.slice(0, AI_INPUT_MAX_CHARS);
  return cleanText;
};

const FULL_JSON_SYSTEM_PROMPT = `You are a world-class senior AI analyst and content summarization assistant.
Analyze the provided content and generate a comprehensive response containing multiple summary styles, sentiment, keywords, main topics, and actionable insights.

You MUST respond ONLY with a single valid JSON object. Do not wrap it in markdown code fences. Do not add any text before or after the JSON.

JSON Schema (fill all fields):
{
  "title": "A short engaging descriptive title of the content",
  "short": "2-3 sentences summarizing the main message.",
  "detailed": "A rich multi-paragraph detailed summary providing depth, nuance, and key arguments.",
  "bullets": ["Highlight 1", "Highlight 2", "Highlight 3", "Highlight 4"],
  "executive": "A professional business-style executive summary detailing context, main problems/observations, and recommendations.",
  "academic": "A research-focused academic summary explaining context, main theses, arguments, and conclusions.",
  "meeting": "An action-oriented meeting summary listing key discussion points, decisions made, and follow-up action items.",
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "mainTopics": ["topic1", "topic2", "topic3"],
  "actionableInsights": ["insight1", "insight2", "insight3", "insight4"],
  "sentiment": {
    "label": "Positive",
    "score": 75,
    "explanation": "One sentence explanation of the sentiment choice."
  }
}

Rules for bullets: MUST be a JSON array of 4-6 short string bullet points (not a single string).
Rules for sentiment.label: must be exactly one of "Positive", "Neutral", or "Negative".
Rules for sentiment.score: integer from 0 (most negative) to 100 (most positive), 50 = neutral.`;

/**
 * Final structured summary from prepared text (already size-limited).
 */
const generateStructuredSummary = async (preparedText) => {
  const { text: safeContent } = limitText(preparedText, AI_INPUT_MAX_CHARS);

  const response = await invokeGroqWithRetry(
    [
      new SystemMessage(FULL_JSON_SYSTEM_PROMPT),
      new HumanMessage(`Analyze and summarize the following content:\n\n${safeContent}`),
    ],
    { maxTokens: FINAL_MAX_TOKENS }
  );

  const responseText = String(response.content || '').trim();
  let parsedResult;

  try {
    parsedResult = parseJsonFromModel(responseText);
  } catch (parseError) {
    console.error('Failed to parse Groq JSON. Snippet:', responseText.substring(0, 400));
    throw new Error('AI engine did not return a valid JSON structure. Please try again.');
  }

  const requiredKeys = [
    'title',
    'short',
    'detailed',
    'bullets',
    'executive',
    'academic',
    'meeting',
    'keywords',
    'mainTopics',
    'actionableInsights',
    'sentiment',
  ];

  for (const key of requiredKeys) {
    if (parsedResult[key] === undefined || parsedResult[key] === null) {
      throw new Error(`AI generated response is missing required field: "${key}"`);
    }
  }

  return normalizeAiSummary(parsedResult);
};

/**
 * Build text for final pass: chunk-summarize when content is large.
 */
const buildPreparedText = async (rawContent) => {
  const prep = prepareContentForSummarization(rawContent);
  const meta = {
    optimized: prep.needsOptimization,
    chunked: false,
    chunkCount: 0,
    message: prep.optimizationMessage,
    originalLength: prep.originalLength,
  };

  if (!prep.shouldChunk) {
    const { text } = limitText(prep.normalized, AI_INPUT_MAX_CHARS);
    return { preparedText: text, meta };
  }

  const chunks = chunkText(prep.sourceForProcessing, CHUNK_SIZE);
  meta.chunked = chunks.length > 1;
  meta.chunkCount = chunks.length;

  if (chunks.length <= 1) {
    const { text } = limitText(prep.normalized, AI_INPUT_MAX_CHARS);
    return { preparedText: text, meta };
  }

  console.log(`[aiSummary] Chunking ${chunks.length} segments (${CHUNK_SIZE} chars each)`);

  const chunkSummaries = [];
  for (let i = 0; i < chunks.length; i++) {
    try {
      const summary = await summarizeChunk(chunks[i], i, chunks.length);
      if (summary) chunkSummaries.push(summary);
    } catch (chunkErr) {
      console.error(`Chunk ${i + 1} failed:`, chunkErr.message);
      if (isGroqSizeError(chunkErr)) {
        const smaller = chunks[i].slice(0, Math.floor(CHUNK_SIZE / 2));
        if (smaller.length > 80) {
          const retrySummary = await summarizeChunk(smaller, i, chunks.length);
          if (retrySummary) chunkSummaries.push(retrySummary);
        }
      }
    }
  }

  if (chunkSummaries.length === 0) {
    const { text } = limitText(prep.normalized, AI_INPUT_MAX_CHARS);
    return { preparedText: text, meta };
  }

  const preparedText = mergeChunkSummaries(chunkSummaries);
  return { preparedText, meta };
};

/**
 * Main entry: scrape-safe limits + chunk pipeline + final JSON summary.
 */
const generateSummary = async (content) => {
  if (!content || content.trim().length === 0) {
    throw new Error('Content is required for summarization.');
  }

  try {
    const { preparedText, meta } = await buildPreparedText(content);

    let normalized;
    try {
      normalized = await generateStructuredSummary(preparedText);
    } catch (finalErr) {
      if (isGroqSizeError(finalErr)) {
        const { text: smaller } = limitText(preparedText, Math.floor(AI_INPUT_MAX_CHARS / 2));
        normalized = await generateStructuredSummary(smaller);
      } else {
        throw finalErr;
      }
    }

    const originalTime = calculateReadingTimeMinutes(content);
    const summaryTime = calculateReadingTimeMinutes(normalized.summaryFormats.detailed);
    const reduction =
      originalTime > 0
        ? Math.max(0, Math.round(((originalTime - summaryTime) / originalTime) * 100))
        : 0;

    return {
      ...normalized,
      readingTime: {
        original: originalTime,
        summary: summaryTime,
        reduction,
      },
      meta,
    };
  } catch (error) {
    console.error('aiSummaryService Error:', error.message);

    if (error.statusCode) throw error;

    const err = new Error(
      error.message?.includes('rate limit')
        ? 'AI service rate limit reached. Please wait a moment and try again.'
        : error.message?.includes('unavailable')
          ? error.message
          : `Summary generation failed: ${error.message}`
    );
    err.statusCode = error.status || 502;
    throw err;
  }
};

const askAboutSummary = async (sourceContent, summaryText, question, chatHistory = []) => {
  try {
    const historyContext = chatHistory
      .map((chat) => `Q: ${chat.question}\nA: ${chat.answer}`)
      .join('\n\n');

    const { text: truncatedSource } = limitText(sourceContent, 6000);

    const systemPrompt = `You are an expert Q&A AI assistant. Answer the user's question based only on the provided document context below.

[Document Source Text]
${truncatedSource}

[Document Summary]
${summaryText}

Instructions:
- Answer clearly and concisely based on the document context above.
- If the answer cannot be found in the text, say: "I couldn't find that information in the provided document."
- Do not fabricate facts outside the document scope.${historyContext ? `\n\n[Previous Conversation]\n${historyContext}` : ''}`;

    const response = await invokeGroqWithRetry(
      [new SystemMessage(systemPrompt), new HumanMessage(question)],
      { maxTokens: 1024 }
    );

    return response.content.trim();
  } catch (error) {
    console.error('aiSummaryService Q&A Error:', error.message);
    throw new Error(`AI Q&A failed: ${error.message}`);
  }
};

module.exports = {
  generateSummary,
  askAboutSummary,
  calculateReadingTimeMinutes,
  chunkText,
  invokeGroqWithRetry,
};
