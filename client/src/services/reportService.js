import api from './api';

export async function getDailyReport(date) {
  const { data } = await api.get('/reports/daily', { params: { date } });
  return data;
}

export async function getMonthToDateReport(date) {
  const { data } = await api.get('/reports/month-to-date', { params: { date } });
  return data;
}

export async function getPreviousMonthReport(date) {
  const { data } = await api.get('/reports/monthly', { params: { date } });
  return data;
}

export async function getChartData({ date, from, to } = {}) {
  const params = {};
  if (from && to) {
    params.from = from;
    params.to = to;
  } else if (date) {
    params.date = date;
  }
  const { data } = await api.get('/reports/chart', { params });
  return data;
}
