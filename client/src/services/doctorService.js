import api from './api';

export async function listPatients() {
  const { data } = await api.get('/doctor/patients');
  return data;
}

export async function searchPatients(params = {}) {
  const { data } = await api.get('/doctor/patients/search', { params });
  return data;
}

export async function getPatient(patientId) {
  const { data } = await api.get(`/doctor/patients/${patientId}`);
  return data;
}

export async function assignPatient(patientId) {
  const { data } = await api.post(`/doctor/patients/${patientId}/assign`);
  return data;
}

export async function unassignPatient(patientId) {
  const { data } = await api.delete(`/doctor/patients/${patientId}`);
  return data;
}

export async function getPatientReadings(patientId, params = {}) {
  const { data } = await api.get(`/doctor/patients/${patientId}/readings`, { params });
  return data;
}

export async function getPatientDailyReport(patientId, date) {
  const { data } = await api.get(`/doctor/patients/${patientId}/reports/daily`, {
    params: { date },
  });
  return data;
}

export async function getPatientMonthToDateReport(patientId, date) {
  const { data } = await api.get(`/doctor/patients/${patientId}/reports/month-to-date`, {
    params: { date },
  });
  return data;
}

export async function getPatientPreviousMonthReport(patientId, date) {
  const { data } = await api.get(`/doctor/patients/${patientId}/reports/monthly`, {
    params: { date },
  });
  return data;
}

export async function getPatientChartData(patientId, { date, from, to } = {}) {
  const params = {};
  if (from && to) {
    params.from = from;
    params.to = to;
  } else if (date) {
    params.date = date;
  }
  const { data } = await api.get(`/doctor/patients/${patientId}/reports/chart`, { params });
  return data;
}
