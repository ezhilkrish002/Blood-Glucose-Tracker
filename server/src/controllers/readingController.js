const readingService = require('../services/readingService');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  const result = await readingService.listReadings(req.user.id, req.query);
  res.status(200).json({
    success: true,
    message: 'Readings retrieved successfully',
    data: result,
  });
});

const getById = asyncHandler(async (req, res) => {
  const reading = await readingService.getReadingById(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Reading retrieved successfully',
    data: { reading },
  });
});

const create = asyncHandler(async (req, res) => {
  const reading = await readingService.createReading(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Reading created successfully',
    data: { reading },
  });
});

const update = asyncHandler(async (req, res) => {
  const reading = await readingService.updateReading(req.user.id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Reading updated successfully',
    data: { reading },
  });
});

const remove = asyncHandler(async (req, res) => {
  await readingService.deleteReading(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Reading deleted successfully',
    data: null,
  });
});

module.exports = { list, getById, create, update, remove };
