const mongoose = require('mongoose');

const workspaceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Workspace name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  description: { type: String, default: '', maxlength: 500 },
  color: { type: String, default: '#6366F1' },
  icon: { type: String, default: 'workspace' },
  members: { type: Number, default: 1 },
  settings: {
    defaultPlatform: { type: String, default: 'instagram' },
    defaultTone: { type: String, default: 'professional' },
    brandVoice: { type: String, default: '' },
  },
  isArchived: { type: Boolean, default: false },
}, { timestamps: true, toJSON: { virtuals: true } });

// Virtual: post count
workspaceSchema.virtual('posts', {
  ref: 'GeneratedContent',
  localField: '_id',
  foreignField: 'workspace',
  count: true,
});

module.exports = mongoose.model('Workspace', workspaceSchema);
