const path = require('path');
const fs = require('fs');

const envPath = path.resolve(__dirname, '..', '.env');

if (fs.existsSync(envPath)) {
  require('dotenv').config({ path: envPath, override: true });
  console.log(`Loaded environment from ${envPath}`);
} else {
  console.error(`ERROR: Missing ${envPath}`);
  console.error('Copy backend/.env.example to backend/.env and fill in your values.');
  process.exit(1);
}

const isProduction = process.env.NODE_ENV === 'production';

// JWT — required for auth (dev fallback so server never crashes locally)
if (!process.env.JWT_SECRET?.trim()) {
  if (isProduction) {
    console.error('CRITICAL: JWT_SECRET is required in production.');
    process.exit(1);
  }
  process.env.JWT_SECRET = 'summarizer_dev_jwt_secret_change_before_production';
  console.warn('WARNING: JWT_SECRET not set — using temporary development secret.');
}

// MongoDB — required
if (!process.env.MONGO_URI?.trim()) {
  console.error('CRITICAL: MONGO_URI is missing in backend/.env');
  process.exit(1);
}

// Groq — optional at startup (only needed for AI summaries)
if (!process.env.GROQ_API_KEY?.trim()) {
  console.warn('WARNING: GROQ_API_KEY not set — summarization will not work until you add it to .env');
}

module.exports = {
  port: Number(process.env.PORT) || 5003,
  mongoUri: process.env.MONGO_URI.trim(),
  jwtSecret: process.env.JWT_SECRET,
  groqApiKey: process.env.GROQ_API_KEY || '',
  nodeEnv: process.env.NODE_ENV || 'development',
};
