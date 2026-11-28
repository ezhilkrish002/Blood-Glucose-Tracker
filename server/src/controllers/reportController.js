const reportService = require('../services/reportService');
const asyncHandler = require('../utils/asyncHandler');

const daily = asyncHandler(async (req, res) => {
  const report = await reportService.getDailyReport(req.user.id, req.query.date);
  res.status(200).json({
    success: true,
    message: report.empty ? 'No readings found for this date' : 'Daily report generated',
    data: { report },
  });
});

const monthToDate = asyncHandler(async (req, res) => {
  const report = await reportService.getMonthToDateReport(req.user.id, req.query.date);
  res.status(200).json({
    success: true,
    message: report.empty
      ? 'No readings found for this period'
      : 'Month-to-date report generated',
    data: { report },
  });
});

const monthly = asyncHandler(async (req, res) => {
  const report = await reportService.getPreviousMonthReport(req.user.id, req.query.date);
  res.status(200).json({
    success: true,
    message: report.empty
      ? 'No readings found for the previous month'
      : 'Previous-month report generated',
    data: { report },
  });
});

const chart = asyncHandler(async (req, res) => {
  const chartData = await reportService.getMonthlyChartData(req.user.id, req.query.date);
  res.status(200).json({
    success: true,
    message: 'Chart data retrieved',
    data: { chart: chartData },
  });
});

module.exports = { daily, monthToDate, monthly, chart };
