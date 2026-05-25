const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');

const {
  getUsers,
  getUser,
  updateUserProfile,
  deleteUserById,
  updateUserRole,
} = require('../controllers/userController');

const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');

// ─── Validators ───────────────────────────────────────────────────────────────
const mongoIdValidator = (field = 'id') => [
  param(field).isMongoId().withMessage(`Invalid ${field}`),
];

const updateUserValidator = [
  body('name')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),

  body('phone')
    .optional({ values: 'falsy' })
    .isMobilePhone().withMessage('Please provide a valid phone number'),

  body('city')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 50 }).withMessage('City cannot exceed 50 characters'),

  body('email')
    .not().exists().withMessage('Email cannot be updated via this endpoint'),

  body('password')
    .not().exists().withMessage('Use /change-password to update password'),

  body('role')
    .not().exists().withMessage('Role cannot be updated via this endpoint'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────
// All routes require authentication
router.use(protect);

// Admin: get all users
router.get('/', authorize('admin'), getUsers);

// Admin: change user role  — static path before /:id
router.patch(
  '/:id/role',
  authorize('admin'),
  mongoIdValidator('id'),
  [body('role').isIn(['user', 'donor', 'admin']).withMessage('Invalid role')],
  validate,
  updateUserRole
);

// Admin: delete user
router.delete('/:id', authorize('admin'), mongoIdValidator('id'), validate, deleteUserById);

// Admin or Self: get a single user
router.get('/:id', mongoIdValidator('id'), validate, getUser);

// Self: update own profile
router.patch('/:id', mongoIdValidator('id'), updateUserValidator, validate, updateUserProfile);

module.exports = router;
