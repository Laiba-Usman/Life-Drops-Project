const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const Donor = require('../models/Donor');
const User = require('../models/User');

// ─── POST /api/donors/register ────────────────────────────────────────────────
const register = asyncHandler(async (req, res) => {
  // Check if already registered as donor
  const existing = await Donor.findOne({ user: req.user._id });
  if (existing) throw new ApiError(409, 'You are already registered as a donor');

  const donor = await Donor.create({ user: req.user._id, ...req.body });

  // Update user role to donor
  await User.findByIdAndUpdate(req.user._id, { role: 'donor' });

  const populated = await donor.populate('user', 'name email phone city');
  res.status(201).json(new ApiResponse(201, populated, 'Donor registered successfully'));
});

// ─── GET /api/donors ──────────────────────────────────────────────────────────
const getDonors = asyncHandler(async (req, res) => {
  const { bloodGroup, city, isAvailable, page = 1, limit = 10 } = req.query;
  const filter = {};

  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (city) filter.city = { $regex: city, $options: 'i' };
  if (isAvailable !== undefined) filter.isAvailable = isAvailable === 'true';

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Donor.countDocuments(filter);
  const donors = await Donor.find(filter)
    .populate('user', 'name email phone city')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ totalDonations: -1, createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, {
      donors,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    }, 'Donors fetched successfully')
  );
});

// ─── GET /api/donors/my/profile ───────────────────────────────────────────────
const getMyDonorProfile = asyncHandler(async (req, res) => {
  const donor = await Donor.findOne({ user: req.user._id }).populate('user', 'name email phone city');
  if (!donor) throw new ApiError(404, 'Donor profile not found for this user');
  res.status(200).json(new ApiResponse(200, donor, 'Your donor profile'));
});

// ─── GET /api/donors/:id ──────────────────────────────────────────────────────
const getDonor = asyncHandler(async (req, res) => {
  const donor = await Donor.findById(req.params.id).populate('user', 'name email phone city');
  if (!donor) throw new ApiError(404, 'Donor not found');
  res.status(200).json(new ApiResponse(200, donor, 'Donor fetched successfully'));
});

// ─── PATCH /api/donors/:id ────────────────────────────────────────────────────
const updateDonorProfile = asyncHandler(async (req, res) => {
  const donor = await Donor.findById(req.params.id);
  if (!donor) throw new ApiError(404, 'Donor not found');

  if (donor.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only update your own donor profile');
  }

  const updated = await Donor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('user', 'name email phone city');

  res.status(200).json(new ApiResponse(200, updated, 'Donor profile updated successfully'));
});

// ─── PATCH /api/donors/my/availability ──────────────────────────────────────
const toggleMyAvailability = asyncHandler(async (req, res) => {
  const donor = await Donor.findOne({ user: req.user._id });
  if (!donor) throw new ApiError(404, 'Donor profile not found');

  donor.isAvailable = !donor.isAvailable;
  await donor.save();

  res.status(200).json(
    new ApiResponse(200, donor, `Availability set to ${donor.isAvailable}`)
  );
});

// ─── PATCH /api/donors/:id/record-donation (Admin) ───────────────────────────
const markDonation = asyncHandler(async (req, res) => {
  const donor = await Donor.findByIdAndUpdate(
    req.params.id,
    {
      lastDonated: new Date(),
      $inc: { totalDonations: 1 },
      isAvailable: false,
    },
    { new: true }
  );
  if (!donor) throw new ApiError(404, 'Donor not found');
  res.status(200).json(new ApiResponse(200, donor, 'Donation recorded successfully'));
});

module.exports = {
  register,
  getDonors,
  getMyDonorProfile,
  getDonor,
  updateDonorProfile,
  toggleMyAvailability,
  markDonation,
};
