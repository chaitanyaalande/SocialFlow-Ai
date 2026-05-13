const mongoose = require('mongoose');

const generatedContentSchema = new mongoose.Schema({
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
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 200,
  },
  type: {
    type: String,
    enum: ['caption', 'thread', 'carousel', 'hashtags', 'campaign', 'linkedin post', 'image'],
    required: true,
  },
  platform: {
    type: String,
    enum: ['instagram', 'twitter', 'linkedin', 'tiktok', 'facebook', 'all'],
    required: true,
  },
  content: {
    // Store the full generated content as flexible object
    captions: [{ text: String, engagement: String }],
    hashtags: [String],
    threads: [String],
    campaigns: [{ title: String, desc: String, pillars: [String] }],
    carousel: [String],
    raw: String,
  },
  preview: { type: String, maxlength: 500 },
  tags: [{ type: String, maxlength: 50 }],
  status: {
    type: String,
    enum: ['draft', 'published', 'scheduled', 'active', 'archived'],
    default: 'draft',
  },
  brief: {
    brand: String,
    industry: String,
    audience: String,
    tone: String,
    contentType: String,
    additionalContext: String,
  },
  isFavorite: { type: Boolean, default: false },
}, { timestamps: true });

// Index for faster queries
generatedContentSchema.index({ user: 1, createdAt: -1 });
generatedContentSchema.index({ user: 1, type: 1 });
generatedContentSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('GeneratedContent', generatedContentSchema);
