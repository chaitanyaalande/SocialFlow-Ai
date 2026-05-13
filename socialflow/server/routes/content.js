const express = require('express');
const router = express.Router();
const { getContent, saveContent, getContentItem, updateContent, deleteContent, getStats } = require('../controllers/contentController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/stats', getStats);
router.route('/').get(getContent).post(saveContent);
router.route('/:id').get(getContentItem).put(updateContent).delete(deleteContent);

module.exports = router;
