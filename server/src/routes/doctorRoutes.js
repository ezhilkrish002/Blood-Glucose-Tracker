const express = require('express');
const doctorController = require('../controllers/doctorController');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const {
  patientIdParamSchema,
  searchPatientsQuerySchema,
} = require('../validators/doctorValidator');
const {
  readingQuerySchema,
  reportQuerySchema,
  chartQuerySchema,
} = require('../validators/readingValidator');

const router = express.Router();

router.use(authenticate, requireRole('DOCTOR'));

router.get('/patients', doctorController.listPatients);
router.get(
  '/patients/search',
  validate(searchPatientsQuerySchema, 'query'),
  doctorController.searchPatients
);
router.get(
  '/patients/:patientId',
  validate(patientIdParamSchema, 'params'),
  doctorController.getPatient
);
router.post(
  '/patients/:patientId/assign',
  validate(patientIdParamSchema, 'params'),
  doctorController.assignPatient
);
router.delete(
  '/patients/:patientId',
  validate(patientIdParamSchema, 'params'),
  doctorController.unassignPatient
);

router.get(
  '/patients/:patientId/readings',
  validate(patientIdParamSchema, 'params'),
  validate(readingQuerySchema, 'query'),
  doctorController.getPatientReadings
);
router.get(
  '/patients/:patientId/reports/daily',
  validate(patientIdParamSchema, 'params'),
  validate(reportQuerySchema, 'query'),
  doctorController.getPatientDailyReport
);
router.get(
  '/patients/:patientId/reports/month-to-date',
  validate(patientIdParamSchema, 'params'),
  validate(reportQuerySchema, 'query'),
  doctorController.getPatientMonthToDateReport
);
router.get(
  '/patients/:patientId/reports/monthly',
  validate(patientIdParamSchema, 'params'),
  validate(reportQuerySchema, 'query'),
  doctorController.getPatientMonthlyReport
);
router.get(
  '/patients/:patientId/reports/chart',
  validate(patientIdParamSchema, 'params'),
  validate(chartQuerySchema, 'query'),
  doctorController.getPatientChart
);

module.exports = router;
