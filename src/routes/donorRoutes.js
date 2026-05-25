const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');

const {
  register,
  getDonors,
  getMyDonorProfile,
  getDonor,
  updateDonorProfile,
  toggleMyAvailability,
  markDonation,
} = require('../controllers/donorController');

const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');
const { BLOOD_GROUPS } = require('../config/constants');

// ─── Validators ───────────────────────────────────────────────────────────────
const mongoIdValidator = (field = 'id') => [
  param(field).isMongoId().withMessage(`Invalid ${field}`),
];

const registerDonorValidator = [
  body('bloodGroup')
    .notEmpty().withMessage('Blood group is required')
    .isIn(BLOOD_GROUPS).withMessage(`Blood group must be one of: ${BLOOD_GROUPS.join(', ')}`),

  body('city')
    .trim()
    .notEmpty().withMessage('City is required')
    .isLength({ max: 50 }).withMessage('City cannot exceed 50 characters'),

  body('age')
    .isInt({ min: 18, max: 65 }).withMessage('Age must be between 18 and 65'),

  body('weight')
    .optional({ values: 'falsy' })
    .isFloat({ min: 50 }).withMessage('Weight must be at least 50 kg'),

  body('medicalConditions')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 }).withMessage('Medical conditions text cannot exceed 500 characters'),
];

const updateDonorValidator = [
  body('bloodGroup')
    .optional({ values: 'falsy' })
    .isIn(BLOOD_GROUPS).withMessage(`Blood group must be one of: ${BLOOD_GROUPS.join(', ')}`),

  body('city')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 50 }).withMessage('City cannot exceed 50 characters'),

  body('age')
    .optional({ values: 'falsy' })
    .isInt({ min: 18, max: 65 }).withMessage('Age must be between 18 and 65'),

  body('weight')
    .optional({ values: 'falsy' })
    .isFloat({ min: 50 }).withMessage('Weight must be at least 50 kg'),

  body('isAvailable')
    .optional({ values: 'falsy' })
    .isBoolean().withMessage('isAvailable must be true or false'),
];

const searchDonorValidator = [
  query('bloodGroup')
    .optional({ values: 'falsy' })
    .isIn(BLOOD_GROUPS).withMessage(`Invalid blood group`),

  query('city')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 50 }),

  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),

  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────
// Public routes (no auth needed)
router.get('/', searchDonorValidator, validate, getDonors);

// Protected static routes — MUST come before /:id
router.post('/register', protect, registerDonorValidator, validate, register);
router.get('/my/profile', protect, getMyDonorProfile);
router.patch('/my/availability', protect, toggleMyAvailability);

// Public dynamic route
router.get('/:id', mongoIdValidator('id'), validate, getDonor);

// Protected dynamic routes
router.patch('/:id', protect, mongoIdValidator('id'), updateDonorValidator, validate, updateDonorProfile);

// Admin only
router.patch('/:id/record-donation', protect, authorize('admin'), mongoIdValidator('id'), validate, markDonation);

module.exports = router;
