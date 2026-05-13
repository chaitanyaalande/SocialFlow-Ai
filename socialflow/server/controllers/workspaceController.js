const asyncHandler = require('express-async-handler');
const Workspace = require('../models/Workspace');
const GeneratedContent = require('../models/GeneratedContent');

/**
 * @route   GET /api/workspaces
 * @desc    Get all workspaces for user
 * @access  Private
 */
const getWorkspaces = asyncHandler(async (req, res) => {
  const workspaces = await Workspace.find({ user: req.user._id, isArchived: false })
    .sort({ createdAt: -1 })
    .lean();

  // Get post count for each workspace
  const workspacesWithCounts = await Promise.all(
    workspaces.map(async (ws) => {
      const posts = await GeneratedContent.countDocuments({ workspace: ws._id });
      return { ...ws, posts };
    })
  );

  res.json({ success: true, workspaces: workspacesWithCounts });
});

/**
 * @route   POST /api/workspaces
 * @desc    Create new workspace
 * @access  Private
 */
const createWorkspace = asyncHandler(async (req, res) => {
  const { name, description, color, settings } = req.body;

  const workspace = await Workspace.create({
    user: req.user._id,
    name,
    description: description || '',
    color: color || '#6366F1',
    settings: settings || {},
  });

  res.status(201).json({
    success: true,
    message: 'Workspace created successfully',
    workspace: { ...workspace.toObject(), posts: 0 },
  });
});

/**
 * @route   GET /api/workspaces/:id
 * @desc    Get single workspace
 * @access  Private
 */
const getWorkspace = asyncHandler(async (req, res) => {
  const workspace = await Workspace.findOne({ _id: req.params.id, user: req.user._id });
  if (!workspace) {
    res.status(404);
    throw new Error('Workspace not found');
  }
  const posts = await GeneratedContent.countDocuments({ workspace: workspace._id });
  res.json({ success: true, workspace: { ...workspace.toObject(), posts } });
});

/**
 * @route   PUT /api/workspaces/:id
 * @desc    Update workspace
 * @access  Private
 */
const updateWorkspace = asyncHandler(async (req, res) => {
  const workspace = await Workspace.findOne({ _id: req.params.id, user: req.user._id });
  if (!workspace) {
    res.status(404);
    throw new Error('Workspace not found');
  }

  const { name, description, color, settings } = req.body;
  if (name) workspace.name = name;
  if (description !== undefined) workspace.description = description;
  if (color) workspace.color = color;
  if (settings) workspace.settings = { ...workspace.settings.toObject(), ...settings };

  await workspace.save();
  res.json({ success: true, message: 'Workspace updated', workspace });
});

/**
 * @route   DELETE /api/workspaces/:id
 * @desc    Delete workspace (soft delete)
 * @access  Private
 */
const deleteWorkspace = asyncHandler(async (req, res) => {
  const workspace = await Workspace.findOne({ _id: req.params.id, user: req.user._id });
  if (!workspace) {
    res.status(404);
    throw new Error('Workspace not found');
  }

  workspace.isArchived = true;
  await workspace.save();

  res.json({ success: true, message: 'Workspace deleted successfully' });
});

module.exports = { getWorkspaces, createWorkspace, getWorkspace, updateWorkspace, deleteWorkspace };
