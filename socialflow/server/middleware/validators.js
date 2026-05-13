const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
};

const authValidators = {
  signup: [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  login: [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
};

const workspaceValidators = {
  create: [
    body('name').trim().notEmpty().withMessage('Workspace name is required').isLength({ max: 100 }),
    body('color').optional().isHexColor().withMessage('Invalid color format'),
  ],
};

const contentValidators = {
  generate: [
    body('brand').trim().notEmpty().withMessage('Brand name is required'),
    body('platform').isIn(['instagram', 'twitter', 'linkedin', 'tiktok', 'facebook']).withMessage('Invalid platform'),
    body('tone').isIn(['professional', 'casual', 'inspirational', 'humorous', 'educational', 'bold', 'luxury', 'conversational']).withMessage('Invalid tone'),
  ],
};

module.exports = { validate, authValidators, workspaceValidators, contentValidators };
