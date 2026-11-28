const { prisma } = require('../config/database');
const AppError = require('../utils/AppError');
const readingService = require('./readingService');
const reportService = require('./reportService');

function serializePatient(user, assignedAt) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    assignedAt: assignedAt || null,
  };
}

async function assertDoctorPatientAccess(doctorId, patientId) {
  const assignment = await prisma.doctorPatient.findUnique({
    where: {
      doctor_patient_unique: { doctorId, patientId },
    },
  });

  if (!assignment) {
    throw new AppError('Patient is not assigned to you.', 403);
  }

  return assignment;
}

async function listAssignedPatients(doctorId) {
  const rows = await prisma.doctorPatient.findMany({
    where: { doctorId },
    include: {
      patient: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return rows.map((row) => serializePatient(row.patient, row.createdAt));
}

async function searchPatients(doctorId, { q = '', page = 1, limit = 20 } = {}) {
  const term = q.trim();
  const skip = (page - 1) * limit;

  const where = {
    role: 'PATIENT',
    patientAssignments: {
      none: { doctorId },
    },
    ...(term
      ? {
          OR: [
            { name: { contains: term, mode: 'insensitive' } },
            { email: { contains: term, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [total, patients] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' },
      skip,
      take: limit,
    }),
  ]);

  return {
    patients: patients.map((p) => serializePatient(p)),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

async function assignPatient(doctorId, patientId) {
  if (doctorId === patientId) {
    throw new AppError('You cannot assign yourself as a patient.', 400);
  }

  const patient = await prisma.user.findUnique({
    where: { id: patientId },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!patient || patient.role !== 'PATIENT') {
    throw new AppError('Patient account not found.', 404);
  }

  const existing = await prisma.doctorPatient.findUnique({
    where: {
      doctor_patient_unique: { doctorId, patientId },
    },
  });

  if (existing) {
    throw new AppError('This patient is already assigned to you.', 409);
  }

  const assignment = await prisma.doctorPatient.create({
    data: { doctorId, patientId },
  });

  return serializePatient(patient, assignment.createdAt);
}

async function unassignPatient(doctorId, patientId) {
  await assertDoctorPatientAccess(doctorId, patientId);

  await prisma.doctorPatient.delete({
    where: {
      doctor_patient_unique: { doctorId, patientId },
    },
  });

  return { id: patientId };
}

async function getPatientReadings(doctorId, patientId, query) {
  await assertDoctorPatientAccess(doctorId, patientId);
  return readingService.listReadings(patientId, query);
}

async function getPatientDailyReport(doctorId, patientId, date) {
  await assertDoctorPatientAccess(doctorId, patientId);
  return reportService.getDailyReport(patientId, date);
}

async function getPatientMonthToDateReport(doctorId, patientId, date) {
  await assertDoctorPatientAccess(doctorId, patientId);
  return reportService.getMonthToDateReport(patientId, date);
}

async function getPatientMonthlyReport(doctorId, patientId, date) {
  await assertDoctorPatientAccess(doctorId, patientId);
  return reportService.getPreviousMonthReport(patientId, date);
}

async function getPatientChart(doctorId, patientId, query) {
  await assertDoctorPatientAccess(doctorId, patientId);
  return reportService.getMonthlyChartData(patientId, query);
}

async function getPatientSummary(doctorId, patientId) {
  await assertDoctorPatientAccess(doctorId, patientId);

  const patient = await prisma.user.findUnique({
    where: { id: patientId },
    select: { id: true, name: true, email: true },
  });

  if (!patient) {
    throw new AppError('Patient account not found.', 404);
  }

  const readingCount = await prisma.reading.count({ where: { userId: patientId } });

  return {
    ...serializePatient(patient),
    readingCount,
  };
}

module.exports = {
  listAssignedPatients,
  searchPatients,
  assignPatient,
  unassignPatient,
  getPatientReadings,
  getPatientDailyReport,
  getPatientMonthToDateReport,
  getPatientMonthlyReport,
  getPatientChart,
  getPatientSummary,
  assertDoctorPatientAccess,
};
