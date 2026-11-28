const doctorService = require('../services/doctorService');
const asyncHandler = require('../utils/asyncHandler');

const listPatients = asyncHandler(async (req, res) => {
  const patients = await doctorService.listAssignedPatients(req.user.id);
  res.status(200).json({
    success: true,
    message: 'Assigned patients retrieved',
    data: { patients },
  });
});

const searchPatients = asyncHandler(async (req, res) => {
  const result = await doctorService.searchPatients(req.user.id, req.query);
  res.status(200).json({
    success: true,
    message: 'Patients retrieved',
    data: result,
  });
});

const assignPatient = asyncHandler(async (req, res) => {
  const patient = await doctorService.assignPatient(req.user.id, req.params.patientId);
  res.status(201).json({
    success: true,
    message: 'Patient assigned successfully',
    data: { patient },
  });
});

const unassignPatient = asyncHandler(async (req, res) => {
  await doctorService.unassignPatient(req.user.id, req.params.patientId);
  res.status(200).json({
    success: true,
    message: 'Patient unassigned successfully',
    data: null,
  });
});

const getPatient = asyncHandler(async (req, res) => {
  const patient = await doctorService.getPatientSummary(req.user.id, req.params.patientId);
  res.status(200).json({
    success: true,
    message: 'Patient retrieved',
    data: { patient },
  });
});

const getPatientReadings = asyncHandler(async (req, res) => {
  const result = await doctorService.getPatientReadings(
    req.user.id,
    req.params.patientId,
    req.query
  );
  res.status(200).json({
    success: true,
    message: 'Patient readings retrieved',
    data: result,
  });
});

const getPatientDailyReport = asyncHandler(async (req, res) => {
  const report = await doctorService.getPatientDailyReport(
    req.user.id,
    req.params.patientId,
    req.query.date
  );
  res.status(200).json({
    success: true,
    message: report.empty ? 'No readings found for this date' : 'Daily report generated',
    data: { report },
  });
});

const getPatientMonthToDateReport = asyncHandler(async (req, res) => {
  const report = await doctorService.getPatientMonthToDateReport(
    req.user.id,
    req.params.patientId,
    req.query.date
  );
  res.status(200).json({
    success: true,
    message: report.empty ? 'No readings found for this period' : 'Month-to-date report generated',
    data: { report },
  });
});

const getPatientMonthlyReport = asyncHandler(async (req, res) => {
  const report = await doctorService.getPatientMonthlyReport(
    req.user.id,
    req.params.patientId,
    req.query.date
  );
  res.status(200).json({
    success: true,
    message: report.empty
      ? 'No readings found for the previous month'
      : 'Previous-month report generated',
    data: { report },
  });
});

const getPatientChart = asyncHandler(async (req, res) => {
  const chart = await doctorService.getPatientChart(
    req.user.id,
    req.params.patientId,
    req.query
  );
  res.status(200).json({
    success: true,
    message: 'Chart data retrieved',
    data: { chart },
  });
});

module.exports = {
  listPatients,
  searchPatients,
  assignPatient,
  unassignPatient,
  getPatient,
  getPatientReadings,
  getPatientDailyReport,
  getPatientMonthToDateReport,
  getPatientMonthlyReport,
  getPatientChart,
};
