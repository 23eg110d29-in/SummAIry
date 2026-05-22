const express = require('express');
const { askQuestion, getChatHistory } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all routes
router.use(protect);

router.post('/', askQuestion);
router.get('/:summaryId', getChatHistory);

module.exports = router;
