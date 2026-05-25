const express = require('express');
const router = express.Router();
const { body, query, param } = require('express-validator');

const { create, getAll, getMy, getOne, updateStatus, remove } = require('../controllers/requestController');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');
const { BLOOD_GROUPS, REQUEST_STATUS, URGENCY_LEVELS } = require('../config/constants');

// ─── Validators ───────────────────────────────────────────────────────────────
const mongoIdValidator = (field = 'id') => [
  param(field).isMongoId().withMessage(`Invalid ${field}`),
];

const createRequestValidator = [
  body('bloodGroup')
    .notEmpty().withMessage('Blood group is required')
    .isIn(BLOOD_GROUPS).withMessage(`Blood group must be one of: ${BLOOD_GROUPS.join(', ')}`),

  body('units')
    .isInt({ min: 1, max: 10 }).withMessage('Units must be between 1 and 10'),

  body('hospital')
    .trim()
    .notEmpty().withMessage('Hospital name is required')
    .isLength({ max: 100 }).withMessage('Hospital name cannot exceed 100 characters'),

  body('city')
    .trim()
    .notEmpty().withMessage('City is required'),

  body('urgency')
    .optional({ values: 'falsy' })
    .isIn(Object.values(URGENCY_LEVELS))
    .withMessage('Urgency must be normal, urgent, or critical'),

  body('patientName')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 50 }).withMessage('Patient name cannot exceed 50 characters'),

  body('contactPhone')
    .optional({ values: 'falsy' })
    .isMobilePhone().withMessage('Invalid contact phone number'),

  body('notes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
];

const updateStatusValidator = [
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(Object.values(REQUEST_STATUS))
    .withMessage(`Status must be one of: ${Object.values(REQUEST_STATUS).join(', ')}`),
];

const listRequestsValidator = [
  query('bloodGroup').optional({ values: 'falsy' }).isIn(BLOOD_GROUPS),
  query('city').optional({ values: 'falsy' }).trim(),
  query('status').optional({ values: 'falsy' }).isIn(Object.values(REQUEST_STATUS)),
  query('urgency').optional({ values: 'falsy' }).isIn(Object.values(URGENCY_LEVELS)),
  query('page').optional({ values: 'falsy' }).isInt({ min: 1 }),
  query('limit').optional({ values: 'falsy' }).isInt({ min: 1, max: 50 }),
];

// ─── Routes ───────────────────────────────────────────────────────────────────
// Static paths first — MUST be before /:id routes
router.post('/',    protect, createRequestValidator, validate, create);
router.get('/my',   protect, getMy);

// Admin: get ALL requests — static path, declare before /:id
router.get('/',     protect, authorize('admin'), listRequestsValidator, validate, getAll);

// Dynamic :id routes
router.get('/:id',          protect, mongoIdValidator('id'), validate, getOne);
router.patch('/:id/status', protect, authorize('admin'), mongoIdValidator('id'), updateStatusValidator, validate, updateStatus);
router.delete('/:id',       protect, authorize('admin'), mongoIdValidator('id'), validate, remove);

module.exports = router;
