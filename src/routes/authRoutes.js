const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

const { register, login, getMe, logout } = require('../controllers/authController');
const { protect } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');

// ─── Validators ───────────────────────────────────────────────────────────────
const registerValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),

  body('email')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

  body('phone')
    .optional({ values: 'falsy' })
    .isMobilePhone().withMessage('Please provide a valid phone number'),

  body('city')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 50 }).withMessage('City cannot exceed 50 characters'),

  body('role')
    .optional({ values: 'falsy' })
    .isIn(['user', 'donor', 'hospital', 'admin']).withMessage('Invalid role'),
];

const loginValidator = [
  body('email')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────
// Public routes
router.post('/register', registerValidator, validate, register);
router.post('/login', loginValidator, validate, login);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;
