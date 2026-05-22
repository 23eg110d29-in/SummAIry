const express = require('express');
const {
  createSummary,
  getSummaries,
  getSummaryById,
  changeSummaryType,
  deleteSummary,
  getAnalytics,
} = require('../controllers/summaryController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// All routes require authentication
router.use(protect);

// 1. Get analytics dashboard data (Placed BEFORE /:id to prevent route clash!)
router.get('/analytics/dashboard', getAnalytics);

// 2. Fetch and create routes
router.get('/', getSummaries);
router.post('/', upload.single('file'), createSummary);

// 3. Document-specific routes
router.get('/:id', getSummaryById);
router.put('/:id/type', changeSummaryType);
router.delete('/:id', deleteSummary);

module.exports = router;
