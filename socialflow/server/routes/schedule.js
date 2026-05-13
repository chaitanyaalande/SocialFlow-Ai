const express = require('express');
const router = express.Router();
const { getScheduled, schedulePost, updateScheduled, deleteScheduled } = require('../controllers/scheduleController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getScheduled).post(schedulePost);
router.route('/:id').put(updateScheduled).delete(deleteScheduled);

module.exports = router;
