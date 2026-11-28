const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { prisma } = require('../config/database');
const { env } = require('../config/env');
const AppError = require('../utils/AppError');

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || 'PATIENT',
    createdAt: user.createdAt,
  };
}

function signToken(userId) {
  return jwt.sign({ userId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  };
}

async function register({ name, email, password, role = 'PATIENT' }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, [
      { field: 'email', message: 'An account with this email already exists.' },
    ]);
  }

  const selectedRole = role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT';
  const hashed = await bcrypt.hash(password, env.bcryptSaltRounds);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashed,
      role: selectedRole,
    },
  });

  const token = signToken(user.id);
  return { user: sanitizeUser(user), token };
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user.id);
  return { user: sanitizeUser(user), token };
}

async function getMe(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return user;
}

module.exports = {
  register,
  login,
  getMe,
  sanitizeUser,
  getCookieOptions,
  signToken,
};
