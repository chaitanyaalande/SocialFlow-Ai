const mongoose = require('mongoose');

const scheduledPostSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  workspace: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    default: null,
  },
  content: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'GeneratedContent',
    default: null,
  },
  title: { type: String, required: true, maxlength: 200 },
  platform: {
    type: String,
    enum: ['instagram', 'twitter', 'linkedin', 'tiktok', 'facebook'],
    required: true,
  },
  scheduledDate: { type: Date, required: true },
  scheduledTime: { type: String, required: true }, // "HH:MM" format
  status: {
    type: String,
    enum: ['pending', 'published', 'failed', 'cancelled'],
    default: 'pending',
  },
  notes: { type: String, default: '' },
}, { timestamps: true });

scheduledPostSchema.index({ user: 1, scheduledDate: 1 });

module.exports = mongoose.model('ScheduledPost', scheduledPostSchema);
