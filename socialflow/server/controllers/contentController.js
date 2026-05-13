const asyncHandler = require('express-async-handler');
const GeneratedContent = require('../models/GeneratedContent');

/**
 * @route   GET /api/content
 * @desc    Get all content for user (paginated)
 * @access  Private
 */
const getContent = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, type, platform, status, search, workspace } = req.query;

  const query = { user: req.user._id };
  if (type && type !== 'all') query.type = type;
  if (platform && platform !== 'all') query.platform = platform;
  if (status && status !== 'all') query.status = status;
  if (workspace) query.workspace = workspace;
  if (search) query.title = { $regex: search, $options: 'i' };

  const total = await GeneratedContent.countDocuments(query);
  const content = await GeneratedContent.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean();

  res.json({
    success: true,
    content,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      limit: Number(limit),
    },
  });
});

/**
 * @route   POST /api/content
 * @desc    Save generated content to library
 * @access  Private
 */
const saveContent = asyncHandler(async (req, res) => {
  const { title, type, platform, content, preview, tags, status, brief, workspace } = req.body;

  if (!title || !type || !platform) {
    res.status(400);
    throw new Error('Title, type, and platform are required');
  }

  const item = await GeneratedContent.create({
    user: req.user._id,
    workspace: workspace || null,
    title,
    type,
    platform,
    content: content || {},
    preview: preview || '',
    tags: tags || [],
    status: status || 'draft',
    brief: brief || {},
  });

  res.status(201).json({
    success: true,
    message: 'Content saved to library',
    content: item,
  });
});

/**
 * @route   GET /api/content/:id
 * @desc    Get single content item
 * @access  Private
 */
const getContentItem = asyncHandler(async (req, res) => {
  const item = await GeneratedContent.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) {
    res.status(404);
    throw new Error('Content not found');
  }
  res.json({ success: true, content: item });
});

/**
 * @route   PUT /api/content/:id
 * @desc    Update content item
 * @access  Private
 */
const updateContent = asyncHandler(async (req, res) => {
  const item = await GeneratedContent.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) {
    res.status(404);
    throw new Error('Content not found');
  }

  const { title, content, preview, tags, status, isFavorite } = req.body;
  if (title) item.title = title;
  if (content) item.content = content;
  if (preview !== undefined) item.preview = preview;
  if (tags) item.tags = tags;
  if (status) item.status = status;
  if (isFavorite !== undefined) item.isFavorite = isFavorite;

  await item.save();
  res.json({ success: true, message: 'Content updated', content: item });
});

/**
 * @route   DELETE /api/content/:id
 * @desc    Delete content item
 * @access  Private
 */
const deleteContent = asyncHandler(async (req, res) => {
  const item = await GeneratedContent.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) {
    res.status(404);
    throw new Error('Content not found');
  }
  await item.deleteOne();
  res.json({ success: true, message: 'Content deleted' });
});

/**
 * @route   GET /api/content/stats
 * @desc    Get content stats for dashboard
 * @access  Private
 */
const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [total, byPlatform, byType, recent] = await Promise.all([
    GeneratedContent.countDocuments({ user: userId }),
    GeneratedContent.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$platform', count: { $sum: 1 } } },
    ]),
    GeneratedContent.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]),
    GeneratedContent.find({ user: userId }).sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  // Weekly activity (last 7 days)
  const weeklyData = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const start = new Date(date.setHours(0, 0, 0, 0));
    const end = new Date(date.setHours(23, 59, 59, 999));
    const count = await GeneratedContent.countDocuments({ user: userId, createdAt: { $gte: start, $lte: end } });
    weeklyData.push({ label: start.toLocaleDateString('en-US', { weekday: 'short' }), value: count });
  }

  res.json({
    success: true,
    stats: {
      total,
      byPlatform: byPlatform.reduce((acc, b) => ({ ...acc, [b._id]: b.count }), {}),
      byType: byType.reduce((acc, b) => ({ ...acc, [b._id]: b.count }), {}),
      recent,
      weeklyActivity: weeklyData,
      timeSaved: req.user.stats?.timeSaved || 0,
    },
  });
});

module.exports = { getContent, saveContent, getContentItem, updateContent, deleteContent, getStats };
