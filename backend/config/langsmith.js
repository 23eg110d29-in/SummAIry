const initLangSmith = () => {
  const tracingEnabled = process.env.LANGCHAIN_TRACING_V2 === 'true';
  const apiKey = process.env.LANGCHAIN_API_KEY;

  if (tracingEnabled && apiKey) {
    // LangChain reads these env vars automatically when tracing is enabled
    process.env.LANGCHAIN_ENDPOINT =
      process.env.LANGCHAIN_ENDPOINT || 'https://api.smith.langchain.com';
    process.env.LANGCHAIN_PROJECT =
      process.env.LANGCHAIN_PROJECT || 'AI-Content-Summarizer';
    console.log(`LangSmith Tracing: ENABLED. Project: ${process.env.LANGCHAIN_PROJECT}`);
  } else {
    if (tracingEnabled && !apiKey) {
      console.warn('LangSmith Tracing: LANGCHAIN_TRACING_V2 is true but LANGCHAIN_API_KEY is missing.');
    }
    console.log('LangSmith Tracing: DISABLED (Set LANGCHAIN_TRACING_V2=true and LANGCHAIN_API_KEY to enable)');
  }
};

module.exports = initLangSmith;
