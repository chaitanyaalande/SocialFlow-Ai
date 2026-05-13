const express = require('express');
const router = express.Router();
const { generateContent, regenContent, enhanceImagePrompt } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { success: false, message: 'Too many AI requests. Please wait a moment.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(protect);
router.post('/generate', aiLimiter, generateContent);
router.post('/regenerate', aiLimiter, regenContent);
router.post('/image-prompt', aiLimiter, enhanceImagePrompt);

module.exports = router;
