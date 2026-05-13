const express = require('express');
const router = express.Router();
const { exportMarkdown, exportJSON, exportPDF, exportZIP } = require('../controllers/exportController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/markdown', exportMarkdown);
router.get('/json', exportJSON);
router.get('/pdf', exportPDF);
router.get('/zip', exportZIP);

module.exports = router;
