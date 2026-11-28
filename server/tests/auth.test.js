const {
  request,
  app,
  cleanDatabase,
  createUser,
  loginAs,
} = require('./helpers');

beforeEach(async () => {
  await cleanDatabase();
});

afterAll(async () => {
  const { prisma } = require('./helpers');
  await prisma.$disconnect();
});

describe('Authentication', () => {
  test('successful registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'Password1!',
      confirmPassword: 'Password1!',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('ada@example.com');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.headers['set-cookie']).toEqual(
      expect.arrayContaining([expect.stringContaining('token=')])
    );
  });

  test('duplicate email registration', async () => {
    await createUser({ email: 'dup@example.com' });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Other User',
      email: 'dup@example.com',
      password: 'Password1!',
      confirmPassword: 'Password1!',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('successful login', async () => {
    await createUser({ email: 'login@example.com', password: 'Password1!' });

    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'Password1!',
    });

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('login@example.com');
    expect(res.body.data.user.password).toBeUndefined();
  });

  test('incorrect password', async () => {
    await createUser({ email: 'badpass@example.com', password: 'Password1!' });

    const res = await request(app).post('/api/auth/login').send({
      email: 'badpass@example.com',
      password: 'WrongPassword',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('accessing protected routes without authentication', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('accessing me after login', async () => {
    await createUser({ email: 'me@example.com', password: 'Password1!' });
    const { agent, res: loginRes } = await loginAs('me@example.com', 'Password1!');
    expect(loginRes.status).toBe(200);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe('me@example.com');
  });
});
