const mongoose = require('mongoose');

/** Block API calls when MongoDB is not connected */
const requireDb = (req, res, next) => {
  if (mongoose.connection.readyState === 1) {
    return next();
  }
  return res.status(503).json({
    success: false,
    message:
      'Database is not connected. Open MongoDB Atlas → Network Access → add your IP (or 0.0.0.0/0), then restart the backend.',
  });
};

module.exports = { requireDb };
