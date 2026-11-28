const request = require('supertest');
const bcrypt = require('bcrypt');
const { prisma } = require('../src/config/database');
const app = require('../src/app');
const { formatDateOnly, todayDateOnly } = require('../src/utils/dateHelpers');

async function cleanDatabase() {
  await prisma.reading.deleteMany();
  await prisma.user.deleteMany();
}

async function createUser({
  name = 'Test User',
  email = `user-${Date.now()}@test.app`,
  password = 'Password1!',
} = {}) {
  const hashed = await bcrypt.hash(password, 4);
  const user = await prisma.user.create({
    data: { name, email, password: hashed },
  });
  return { user, password };
}

async function loginAs(email, password) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/login').send({ email, password });
  return { agent, res };
}

function todayStr() {
  return formatDateOnly(todayDateOnly());
}

function daysAgoStr(days) {
  const d = todayDateOnly();
  d.setUTCDate(d.getUTCDate() - days);
  return formatDateOnly(d);
}

module.exports = {
  app,
  prisma,
  request,
  cleanDatabase,
  createUser,
  loginAs,
  todayStr,
  daysAgoStr,
};
