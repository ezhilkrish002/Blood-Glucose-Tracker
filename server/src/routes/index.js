const express = require('express');
const authRoutes = require('./authRoutes');
const readingRoutes = require('./readingRoutes');
const reportRoutes = require('./reportRoutes');
const doctorRoutes = require('./doctorRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Sweety API is healthy',
    data: { status: 'ok', timestamp: new Date().toISOString() },
  });
});

router.use('/auth', authRoutes);
router.use('/readings', readingRoutes);
router.use('/reports', reportRoutes);
router.use('/doctor', doctorRoutes);

module.exports = router;
