const {
  cleanDatabase,
  createUser,
  loginAs,
  todayStr,
  daysAgoStr,
  prisma,
} = require('./helpers');
const { parseDateOnly, getPreviousMonthBounds, formatDateOnly } = require('../src/utils/dateHelpers');

let agent;

beforeEach(async () => {
  await cleanDatabase();
  await createUser({ email: 'reports@example.com', password: 'Password1!' });
  ({ agent } = await loginAs('reports@example.com', 'Password1!'));
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Reports', () => {
  test('correct highest, lowest, average, and count', async () => {
    const date = todayStr();
    await agent.post('/api/readings').send({ date, slot: 'MORNING', value: 90 });
    await agent.post('/api/readings').send({ date, slot: 'AFTER_BREAKFAST', value: 140 });
    await agent.post('/api/readings').send({ date, slot: 'AFTER_LUNCH', value: 110 });

    const res = await agent.get('/api/reports/daily').query({ date });
    expect(res.status).toBe(200);

    const stats = res.body.data.report.statistics;
    expect(stats.highest).toBe(140);
    expect(stats.lowest).toBe(90);
    expect(stats.average).toBe(113.3);
    expect(stats.count).toBe(3);
  });

  test('empty report behavior', async () => {
    const res = await agent.get('/api/reports/daily').query({ date: daysAgoStr(10) });
    expect(res.status).toBe(200);
    expect(res.body.data.report.empty).toBe(true);
    expect(res.body.data.report.statistics.count).toBe(0);
    expect(res.body.data.report.statistics.average).toBeNull();
  });

  test('correct previous-month date range', async () => {
    const selected = parseDateOnly(todayStr());
    const { start, end } = getPreviousMonthBounds(selected);

    // Seed one reading in previous month
    await agent.post('/api/readings').send({
      date: formatDateOnly(start),
      slot: 'MORNING',
      value: 100,
    });

    const res = await agent.get('/api/reports/monthly').query({ date: todayStr() });
    expect(res.status).toBe(200);
    expect(res.body.data.report.period.start).toBe(formatDateOnly(start));
    expect(res.body.data.report.period.end).toBe(formatDateOnly(end));
    expect(res.body.data.report.statistics.count).toBeGreaterThanOrEqual(1);
  });

  test('month-to-date includes only readings through selected date', async () => {
    const date = todayStr();
    await agent.post('/api/readings').send({
      date: daysAgoStr(0),
      slot: 'MORNING',
      value: 100,
    });

    const res = await agent.get('/api/reports/month-to-date').query({ date });
    expect(res.status).toBe(200);
    expect(res.body.data.report.type).toBe('month-to-date');
    expect(res.body.data.report.statistics.count).toBeGreaterThanOrEqual(1);
  });
});
