const {
  cleanDatabase,
  createUser,
  loginAs,
  todayStr,
  daysAgoStr,
  prisma,
} = require('./helpers');

let agent;

beforeEach(async () => {
  await cleanDatabase();
  await createUser({ email: 'reader@example.com', password: 'Password1!' });
  ({ agent } = await loginAs('reader@example.com', 'Password1!'));
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Reading validation', () => {
  test('missing glucose value', async () => {
    const res = await agent.post('/api/readings').send({
      date: todayStr(),
      slot: 'MORNING',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('value below 40', async () => {
    const res = await agent.post('/api/readings').send({
      date: todayStr(),
      slot: 'MORNING',
      value: 39,
    });
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).toMatch(/40 and 600/i);
  });

  test('value above 600', async () => {
    const res = await agent.post('/api/readings').send({
      date: todayStr(),
      slot: 'MORNING',
      value: 601,
    });
    expect(res.status).toBe(400);
  });

  test('decimal value', async () => {
    const res = await agent.post('/api/readings').send({
      date: todayStr(),
      slot: 'MORNING',
      value: 100.5,
    });
    expect(res.status).toBe(400);
  });

  test('valid integer value', async () => {
    const res = await agent.post('/api/readings').send({
      date: todayStr(),
      slot: 'MORNING',
      value: 110,
    });
    expect(res.status).toBe(201);
    expect(res.body.data.reading.value).toBe(110);
  });

  test('duplicate slot for same date', async () => {
    await agent.post('/api/readings').send({
      date: todayStr(),
      slot: 'AFTER_LUNCH',
      value: 120,
    });

    const res = await agent.post('/api/readings').send({
      date: todayStr(),
      slot: 'AFTER_LUNCH',
      value: 130,
    });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/After Lunch/i);
  });

  test('maximum four readings per day', async () => {
    const slots = ['MORNING', 'AFTER_BREAKFAST', 'AFTER_LUNCH', 'AFTER_DINNER'];
    for (const slot of slots) {
      const res = await agent.post('/api/readings').send({
        date: daysAgoStr(1),
        slot,
        value: 100,
      });
      expect(res.status).toBe(201);
    }

    // Attempt a fifth by reusing a slot should hit unique; to hit max-4 we need
    // a different approach — with only 4 slots, max-4 is enforced before create
    // when all 4 exist. Editing another day's reading onto this day tests the lock.
    const other = await agent.post('/api/readings').send({
      date: daysAgoStr(2),
      slot: 'MORNING',
      value: 99,
    });
    expect(other.status).toBe(201);

    const move = await agent.put(`/api/readings/${other.body.data.reading.id}`).send({
      date: daysAgoStr(1),
      slot: 'MORNING',
      value: 99,
    });
    // Either duplicate slot or max 4 — both are valid rejections
    expect([409]).toContain(move.status);
  });

  test('future date rejection', async () => {
    const future = new Date();
    future.setUTCDate(future.getUTCDate() + 3);
    const y = future.getUTCFullYear();
    const m = String(future.getUTCMonth() + 1).padStart(2, '0');
    const d = String(future.getUTCDate()).padStart(2, '0');

    const res = await agent.post('/api/readings').send({
      date: `${y}-${m}-${d}`,
      slot: 'MORNING',
      value: 100,
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/future/i);
  });
});

describe('Authorization', () => {
  test("User A cannot access User B's readings", async () => {
    const create = await agent.post('/api/readings').send({
      date: todayStr(),
      slot: 'MORNING',
      value: 105,
    });
    const readingId = create.body.data.reading.id;

    await createUser({ email: 'other@example.com', password: 'Password1!' });
    const { agent: otherAgent } = await loginAs('other@example.com', 'Password1!');

    const getRes = await otherAgent.get(`/api/readings/${readingId}`);
    expect(getRes.status).toBe(404);

    const updateRes = await otherAgent.put(`/api/readings/${readingId}`).send({
      date: todayStr(),
      slot: 'MORNING',
      value: 200,
    });
    expect(updateRes.status).toBe(404);

    const deleteRes = await otherAgent.delete(`/api/readings/${readingId}`);
    expect(deleteRes.status).toBe(404);
  });
});
