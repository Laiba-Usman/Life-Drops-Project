const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');

// ─── GET /api/users  (Admin only) ─────────────────────────────────────────────
const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, city, role, search } = req.query;
  const filter = {};

  if (city) filter.city = { $regex: city, $options: 'i' };
  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, {
      users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    }, 'Users fetched successfully')
  );
});

// ─── GET /api/users/:id  (Admin or Self) ──────────────────────────────────────
const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  res.status(200).json(new ApiResponse(200, user, 'User fetched successfully'));
});

// ─── PATCH /api/users/:id  (Self only) ────────────────────────────────────────
const updateUserProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'city'];
  const updates = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  });

  if (req.user._id.toString() !== req.params.id && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only update your own profile');
  }

  const user = await User.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!user) throw new ApiError(404, 'User not found');

  res.status(200).json(new ApiResponse(200, user, 'Profile updated successfully'));
});

// ─── DELETE /api/users/:id  (Admin only) ──────────────────────────────────────
const deleteUserById = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  res.status(200).json(new ApiResponse(200, null, 'User deleted successfully'));
});

// ─── PATCH /api/users/:id/role  (Admin only) ──────────────────────────────────
const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true, runValidators: true }
  );
  if (!user) throw new ApiError(404, 'User not found');
  res.status(200).json(new ApiResponse(200, user, 'User role updated successfully'));
});

module.exports = { getUsers, getUser, updateUserProfile, deleteUserById, updateUserRole };
