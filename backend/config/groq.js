const { ChatGroq } = require('@langchain/groq');

if (!process.env.GROQ_API_KEY) {
  console.warn('WARNING: GROQ_API_KEY is not defined in environment variables. AI functionalities will fail.');
}

// Initialize the ChatGroq model with correct LangChain parameter names
const groqModel = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY || 'dummy_key',
  model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
  temperature: 0.1,
  maxTokens: Number(process.env.GROQ_MAX_TOKENS) || 3072,
});

module.exports = groqModel;
