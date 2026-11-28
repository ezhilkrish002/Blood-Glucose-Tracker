const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const { generateCsrfToken, CSRF_COOKIE } = require('../middleware/csrf');
const { env } = require('../config/env');

const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body);

  res.cookie('token', token, authService.getCookieOptions());

  const csrf = generateCsrfToken();
  res.cookie(CSRF_COOKIE, csrf, {
    httpOnly: false,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user, csrfToken: csrf },
  });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body);

  res.cookie('token', token, authService.getCookieOptions());

  const csrf = generateCsrfToken();
  res.cookie(CSRF_COOKIE, csrf, {
    httpOnly: false,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: { user, csrfToken: csrf },
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
  res.clearCookie(CSRF_COOKIE, {
    httpOnly: false,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
    data: null,
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  res.status(200).json({
    success: true,
    message: 'User retrieved successfully',
    data: { user },
  });
});

module.exports = { register, login, logout, me };
