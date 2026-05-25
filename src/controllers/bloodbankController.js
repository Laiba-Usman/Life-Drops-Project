const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const BloodBank = require('../models/BloodBank');
const { BLOOD_GROUPS } = require('../config/constants');

// ─── Seed all blood groups if not present (called at startup) ─────────────────
const seedInventory = async () => {
  for (const group of BLOOD_GROUPS) {
    await BloodBank.findOneAndUpdate(
      { bloodGroup: group },
      { $setOnInsert: { bloodGroup: group, unitsAvailable: 0 } },
      { upsert: true, new: true }
    );
  }
};

// ─── GET /api/bloodbank/inventory ─────────────────────────────────────────────
const getStock = asyncHandler(async (req, res) => {
  const inventory = await BloodBank.find().sort({ bloodGroup: 1 });
  res.status(200).json(new ApiResponse(200, inventory, 'Inventory fetched successfully'));
});

// ─── PATCH /api/bloodbank/inventory/:bloodGroup  (Admin) ─────────────────────
const setStock = asyncHandler(async (req, res) => {
  const { bloodGroup } = req.params;
  const { units } = req.body;

  if (!BLOOD_GROUPS.includes(bloodGroup)) {
    throw new ApiError(400, `Invalid blood group: ${bloodGroup}`);
  }
  if (typeof Number(units) !== 'number' || Number(units) < 0) {
    throw new ApiError(400, 'Units must be a non-negative number');
  }

  const record = await BloodBank.findOneAndUpdate(
    { bloodGroup },
    { unitsAvailable: Number(units), lastUpdatedBy: req.user._id },
    { new: true, upsert: true, runValidators: true }
  );
  res.status(200).json(new ApiResponse(200, record, `Inventory updated for ${bloodGroup}`));
});

// ─── PATCH /api/bloodbank/inventory/:bloodGroup/adjust  (Admin) ───────────────
const adjustStock = asyncHandler(async (req, res) => {
  const { bloodGroup } = req.params;
  const { delta } = req.body; // positive to add, negative to deduct

  const record = await BloodBank.findOne({ bloodGroup });
  if (!record) throw new ApiError(404, `No inventory record found for ${bloodGroup}`);

  const newUnits = record.unitsAvailable + Number(delta);
  if (newUnits < 0) throw new ApiError(400, 'Insufficient blood units in inventory');

  record.unitsAvailable = newUnits;
  record.lastUpdatedBy = req.user._id;
  await record.save();

  res.status(200).json(new ApiResponse(200, record, `Inventory adjusted for ${bloodGroup}`));
});

module.exports = { seedInventory, getStock, setStock, adjustStock };
