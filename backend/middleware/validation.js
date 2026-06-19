const { body, param, query, validationResult } = require('express-validator');

const handleErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const recordValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 150 }).withMessage('Name max 150 chars'),
  body('status').optional().isIn(['active', 'completed', 'pending']).withMessage('Status must be active, completed, or pending'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
  body('category_id').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Invalid category ID'),
  body('due_date').optional({ nullable: true }).isISO8601().withMessage('Invalid date format'),
  body('assigned_to').optional().isLength({ max: 100 }).withMessage('Assigned to max 100 chars'),
  handleErrors,
];

const idValidation = [
  param('id').isInt({ min: 1 }).withMessage('ID must be a positive integer'),
  handleErrors,
];

module.exports = { recordValidation, idValidation };
