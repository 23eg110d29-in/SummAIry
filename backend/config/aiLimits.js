/** Token-safe limits for Groq / llama-3.1-8b-instant */
module.exports = {
  SCRAPE_MAX_CHARS: Number(process.env.SCRAPE_MAX_CHARS) || 4000,
  AI_INPUT_MAX_CHARS: Number(process.env.AI_INPUT_MAX_CHARS) || 4000,
  CHUNK_SIZE: Number(process.env.AI_CHUNK_SIZE) || 1200,
  CHUNK_THRESHOLD: Number(process.env.AI_CHUNK_THRESHOLD) || 2000,
  MAX_SOURCE_FOR_CHUNKING: Number(process.env.AI_MAX_SOURCE_CHARS) || 12000,
  CHUNK_MAX_TOKENS: 800,
  FINAL_MAX_TOKENS: 3072,
  GROQ_RETRY_ATTEMPTS: 1,
};
