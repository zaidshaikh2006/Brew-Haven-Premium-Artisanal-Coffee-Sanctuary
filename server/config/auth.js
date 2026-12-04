import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

export function getJwtSecret() {
  return process.env.JWT_SECRET?.trim() || FALLBACK_SECRET;
}

let cachedAdminHash = null;
let cachedAdminSource = null;

export function getAdminConfig() {
  const username = process.env.ADMIN_USERNAME?.trim() || '';
  const rawPassword = process.env.ADMIN_PASSWORD || '';
  const presetHash = process.env.ADMIN_PASSWORD_HASH?.trim() || '';

  if (presetHash) {
    return { username, passwordHash: presetHash, configured: Boolean(username) };
  }

  if (!username || !rawPassword) {
    return { username: '', passwordHash: '', configured: false };
  }

  if (cachedAdminSource !== rawPassword) {
    cachedAdminHash = bcrypt.hashSync(rawPassword, 10);
    cachedAdminSource = rawPassword;
  }

  return { username, passwordHash: cachedAdminHash, configured: true };
}

export function signSessionToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '1d' });
}

export function verifySessionToken(token) {
  return jwt.verify(token, getJwtSecret());
}

export const SESSION_COOKIE_NAME = 'rh_session';

// Session cookie (no maxAge) so closing the browser requires logging in again on revisit
export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };
}
