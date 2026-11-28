const express = require('express');
const reportController = require('../controllers/reportController');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { reportQuerySchema, chartQuerySchema } = require('../validators/readingValidator');

const router = express.Router();

router.use(authenticate);

router.get('/daily', validate(reportQuerySchema, 'query'), reportController.daily);
router.get('/month-to-date', validate(reportQuerySchema, 'query'), reportController.monthToDate);
router.get('/monthly', validate(reportQuerySchema, 'query'), reportController.monthly);
router.get('/chart', validate(chartQuerySchema, 'query'), reportController.chart);

module.exports = router;
