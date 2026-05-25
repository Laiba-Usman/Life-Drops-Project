const express = require('express');
const router = express.Router();

router.use('/auth',          require('./authRoutes'));
router.use('/users',         require('./userRoutes'));
router.use('/donors',        require('./donorRoutes'));
router.use('/requests',      require('./requestRoutes'));
router.use('/bloodbank',     require('./bloodbankRoutes'));
router.use('/notifications', require('./notificationRoutes'));

module.exports = router;
