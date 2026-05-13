const asyncHandler = require('express-async-handler');
const ScheduledPost = require('../models/ScheduledPost');

/**
 * @route   GET /api/schedule
 * @desc    Get all scheduled posts for user (grouped by day)
 * @access  Private
 */
const getScheduled = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const now = new Date();
  const targetMonth = parseInt(month) || now.getMonth();
  const targetYear = parseInt(year) || now.getFullYear();

  const start = new Date(targetYear, targetMonth, 1);
  const end = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

  const posts = await ScheduledPost.find({
    user: req.user._id,
    scheduledDate: { $gte: start, $lte: end },
    status: { $ne: 'cancelled' },
  }).sort({ scheduledDate: 1, scheduledTime: 1 }).lean();

  // Group by day
  const grouped = {};
  posts.forEach(post => {
    const day = new Date(post.scheduledDate).getDate();
    if (!grouped[day]) grouped[day] = [];
    grouped[day].push(post);
  });

  res.json({ success: true, scheduled: grouped, posts });
});

/**
 * @route   POST /api/schedule
 * @desc    Schedule a post
 * @access  Private
 */
const schedulePost = asyncHandler(async (req, res) => {
  const { title, platform, scheduledDate, scheduledTime, content, workspace, notes } = req.body;

  if (!title || !platform || !scheduledDate || !scheduledTime) {
    res.status(400);
    throw new Error('Title, platform, date, and time are required');
  }

  const post = await ScheduledPost.create({
    user: req.user._id,
    workspace: workspace || null,
    content: content || null,
    title,
    platform,
    scheduledDate: new Date(scheduledDate),
    scheduledTime,
    notes: notes || '',
  });

  res.status(201).json({
    success: true,
    message: 'Post scheduled successfully',
    post,
  });
});

/**
 * @route   PUT /api/schedule/:id
 * @desc    Update scheduled post
 * @access  Private
 */
const updateScheduled = asyncHandler(async (req, res) => {
  const post = await ScheduledPost.findOne({ _id: req.params.id, user: req.user._id });
  if (!post) {
    res.status(404);
    throw new Error('Scheduled post not found');
  }

  const { title, platform, scheduledDate, scheduledTime, status, notes } = req.body;
  if (title) post.title = title;
  if (platform) post.platform = platform;
  if (scheduledDate) post.scheduledDate = new Date(scheduledDate);
  if (scheduledTime) post.scheduledTime = scheduledTime;
  if (status) post.status = status;
  if (notes !== undefined) post.notes = notes;

  await post.save();
  res.json({ success: true, message: 'Scheduled post updated', post });
});

/**
 * @route   DELETE /api/schedule/:id
 * @desc    Cancel/delete scheduled post
 * @access  Private
 */
const deleteScheduled = asyncHandler(async (req, res) => {
  const post = await ScheduledPost.findOne({ _id: req.params.id, user: req.user._id });
  if (!post) {
    res.status(404);
    throw new Error('Scheduled post not found');
  }
  await post.deleteOne();
  res.json({ success: true, message: 'Scheduled post removed' });
});

module.exports = { getScheduled, schedulePost, updateScheduled, deleteScheduled };
