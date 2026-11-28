const crypto = require('crypto');
const AppError = require('../utils/AppError');

const CSRF_COOKIE = 'csrfToken';
const CSRF_HEADER = 'x-csrf-token';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Double-submit cookie CSRF protection.
 * Sets a readable CSRF cookie on safe requests and validates
 * that state-changing requests include a matching header.
 */
function csrfProtection(req, res, next) {
  const cookieToken = req.cookies?.[CSRF_COOKIE];

  if (SAFE_METHODS.has(req.method)) {
    if (!cookieToken) {
      const token = generateCsrfToken();
      res.cookie(CSRF_COOKIE, token, {
        httpOnly: false,
        secure: process.env.COOKIE_SECURE === 'true',
        sameSite: process.env.COOKIE_SAME_SITE || 'lax',
        path: '/',
      });
      res.locals.csrfToken = token;
    } else {
      res.locals.csrfToken = cookieToken;
    }
    return next();
  }

  // Skip CSRF for auth bootstrap endpoints (register/login establish the session)
  const path = req.path || '';
  if (path === '/register' || path === '/login' || path.endsWith('/auth/register') || path.endsWith('/auth/login')) {
    return next();
  }

  const headerToken = req.get(CSRF_HEADER);

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new AppError('Invalid CSRF token. Please refresh and try again.', 403));
  }

  return next();
}

module.exports = { csrfProtection, CSRF_COOKIE, CSRF_HEADER, generateCsrfToken };
