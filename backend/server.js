require('./config/env');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const initLangSmith = require('./config/langsmith');

const app = express();
const PORT = Number(process.env.PORT) || 5003;

// Initialize LangSmith Tracing configurations
initLangSmith();

// Middleware — allow all local Vite dev ports in development
const corsOrigin = process.env.FRONTEND_URL;
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || process.env.NODE_ENV === 'production') {
      if (corsOrigin) return callback(null, corsOrigin);
      return callback(null, true);
    }
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }
    if (corsOrigin && origin === corsOrigin) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Public app config (no auth) — upload rules for frontend
app.get('/api/config/public', (req, res) => {
  const limits = require('./config/uploadLimits');
  res.json({
    success: true,
    data: {
      allowedFileTypes: ['.pdf', '.txt', '.docx'],
      hasUploadSizeLimit: limits.hasUploadSizeLimit,
      maxFileSizeMb: limits.MAX_FILE_SIZE_MB,
      maxFileSizeBytes: limits.hasUploadSizeLimit ? limits.MAX_FILE_SIZE_BYTES : null,
    },
  });
});

// Register API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/summaries', require('./routes/summaryRoutes'));
app.use('/api/chats', require('./routes/chatRoutes'));

// Health & root endpoints
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    mongo: require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

app.get('/', (req, res) => {
  res.json({ success: true, message: 'AI-Powered Content Summarizer API is running.' });
});

// Catch-all route for undefined endpoints
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.message);
  
  // Multer upload errors (file size, invalid type)
  if (err.code === 'LIMIT_FILE_SIZE') {
    const limits = require('./config/uploadLimits');
    const message = limits.hasUploadSizeLimit
      ? `File size limit exceeded. Configure MAX_FILE_SIZE_MB in backend/.env (currently ${limits.MAX_FILE_SIZE_MB} MB).`
      : 'File size limit exceeded.';
    return res.status(400).json({ success: false, message });
  }
  if (err.message?.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('. ') || 'Validation failed',
    });
  }

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// Connect MongoDB first, then start HTTP server
const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    const mongoStatus =
      require('mongoose').connection.readyState === 1 ? 'connected' : 'disconnected';
    console.log(
      `Server started in ${process.env.NODE_ENV || 'development'} mode on port ${PORT} (MongoDB: ${mongoStatus})`
    );
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Change PORT in backend/.env (e.g. 5004) or stop the other process.`);
      process.exit(1);
    } else {
      console.error('Express startup server error:', error.message);
    }
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});

