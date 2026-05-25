const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const BloodRequest = require('../models/BloodRequest');

// ─── POST /api/requests ───────────────────────────────────────────────────────
const create = asyncHandler(async (req, res) => {
  const request = await BloodRequest.create({ requester: req.user._id, ...req.body });
  const populated = await request.populate('requester', 'name email phone city');
  res.status(201).json(new ApiResponse(201, populated, 'Blood request created successfully'));
});

// ─── GET /api/requests  (Admin) ───────────────────────────────────────────────
const getAll = asyncHandler(async (req, res) => {
  const { bloodGroup, city, status, urgency, page = 1, limit = 10 } = req.query;
  const filter = {};

  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (city) filter.city = { $regex: city, $options: 'i' };
  if (status) filter.status = status;
  if (urgency) filter.urgency = urgency;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await BloodRequest.countDocuments(filter);
  const requests = await BloodRequest.find(filter)
    .populate('requester', 'name email phone')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ urgency: -1, createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, {
      requests,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    }, 'Requests fetched successfully')
  );
});

// ─── GET /api/requests/my ─────────────────────────────────────────────────────
const getMy = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = { requester: req.user._id };
  if (status) filter.status = status;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await BloodRequest.countDocuments(filter);
  const requests = await BloodRequest.find(filter)
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, {
      requests,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) },
    }, 'Your requests fetched successfully')
  );
});

// ─── GET /api/requests/:id ────────────────────────────────────────────────────
const getOne = asyncHandler(async (req, res) => {
  const request = await BloodRequest.findById(req.params.id).populate('requester', 'name email phone city');
  if (!request) throw new ApiError(404, 'Blood request not found');
  res.status(200).json(new ApiResponse(200, request, 'Request fetched successfully'));
});

// ─── PATCH /api/requests/:id/status  (Admin) ──────────────────────────────────
const updateStatus = asyncHandler(async (req, res) => {
  const request = await BloodRequest.findById(req.params.id);
  if (!request) throw new ApiError(404, 'Blood request not found');

  request.status = req.body.status;
  if (req.body.status === 'fulfilled') request.fulfilledAt = new Date();
  await request.save();

  res.status(200).json(new ApiResponse(200, request, `Request marked as ${req.body.status}`));
});

// ─── DELETE /api/requests/:id  (Admin) ───────────────────────────────────────
const remove = asyncHandler(async (req, res) => {
  const request = await BloodRequest.findById(req.params.id);
  if (!request) throw new ApiError(404, 'Blood request not found');
  if (request.status === 'fulfilled') {
    throw new ApiError(400, 'Cannot delete a fulfilled request');
  }
  await request.deleteOne();
  res.status(200).json(new ApiResponse(200, null, 'Request deleted successfully'));
});

module.exports = { create, getAll, getMy, getOne, updateStatus, remove };
