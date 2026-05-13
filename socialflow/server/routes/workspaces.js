const express = require('express');
const router = express.Router();
const { getWorkspaces, createWorkspace, getWorkspace, updateWorkspace, deleteWorkspace } = require('../controllers/workspaceController');
const { protect } = require('../middleware/auth');
const { validate, workspaceValidators } = require('../middleware/validators');

router.use(protect);
router.route('/').get(getWorkspaces).post(workspaceValidators.create, validate, createWorkspace);
router.route('/:id').get(getWorkspace).put(updateWorkspace).delete(deleteWorkspace);

module.exports = router;
