const asyncHandler = require('express-async-handler');
const { generateSocialContent, regenerateContent, generateImagePrompt } = require('../services/geminiService');
const User = require('../models/User');

/**
 * @route   POST /api/ai/generate
 * @desc    Generate social media content with Gemini
 * @access  Private
 */
const generateContent = asyncHandler(async (req, res) => {
  const { brand, industry, audience, platform, tone, contentType, additionalContext } = req.body;

  if (!brand || !brand.trim()) {
    res.status(400);
    throw new Error('Brand name is required');
  }

  const result = await generateSocialContent({
    brand: brand.trim(),
    industry: industry || 'technology',
    audience: audience || 'general audience',
    platform: platform || 'instagram',
    tone: tone || 'professional',
    contentType: contentType || 'caption',
    additionalContext: additionalContext || '',
  });

  if (!result.success) {
    res.status(500);
    throw new Error(`AI generation failed: ${result.error}`);
  }

  // Update user stats
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { 'stats.contentGenerated': 1, 'stats.timeSaved': 0.5 },
  });

  res.json({
    success: true,
    message: 'Content generated successfully',
    data: result.data,
    brief: { brand, industry, audience, platform, tone, contentType, additionalContext },
  });
});

/**
 * @route   POST /api/ai/regenerate
 * @desc    Regenerate a specific piece of content
 * @access  Private
 */
const regenContent = asyncHandler(async (req, res) => {
  const { type, brief, previousContent } = req.body;

  const result = await regenerateContent({ type, brief, previousContent });

  if (!result.success) {
    res.status(500);
    throw new Error(`Regeneration failed: ${result.error}`);
  }

  res.json({ success: true, data: result.data });
});

/**
 * @route   POST /api/ai/image-prompt
 * @desc    Enhance an image generation prompt
 * @access  Private
 */
const enhanceImagePrompt = asyncHandler(async (req, res) => {
  const { prompt, style, platform } = req.body;

  if (!prompt) {
    res.status(400);
    throw new Error('Prompt is required');
  }

  const result = await generateImagePrompt({ prompt, style: style || 'photorealistic', platform: platform || 'instagram' });

  if (!result.success) {
    res.status(500);
    throw new Error(`Image prompt enhancement failed: ${result.error}`);
  }

  res.json({ success: true, data: result.data });
});

module.exports = { generateContent, regenContent, enhanceImagePrompt };
