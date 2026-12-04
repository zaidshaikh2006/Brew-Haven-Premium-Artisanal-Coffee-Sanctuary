import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { store } from '../data/storeAdapter.js';
import {
  SESSION_COOKIE_NAME,
  getAdminConfig,
  getCookieOptions,
  signSessionToken,
  verifySessionToken,
} from '../config/auth.js';
import { extractToken } from '../middleware/authMiddleware.js';
import { buildUsernameBase, cleanText, isValidEmail } from '../utils/helpers.js';

const router = Router();

async function generateUniqueUsername(fullName, adminUsername) {
  const base = buildUsernameBase(fullName);
  for (let attempt = 0; attempt < 25; attempt++) {
    const suffix = crypto.randomInt(100, 9999);
    const candidate = `${base}${suffix}`.toLowerCase();
    if (adminUsername && candidate === adminUsername.toLowerCase()) continue;
    const exists = await store.findUserByUsername(candidate);
    if (!exists) return candidate;
  }
  return `${base}${Date.now().toString().slice(-5)}`;
}

router.post('/register', async (req, res, next) => {
  try {
    const fullName = cleanText(req.body?.fullName, 80);
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword =
      typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

    if (!fullName || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: 'All registration fields are mandatory.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Password and Confirm Password do not match.' });
    }

    const existingEmail = await store.findUserByEmail(email);
    if (existingEmail) {
      return res.status(409).json({
        error: 'Already registered with this email address. Please log in.',
      });
    }

    const adminCfg = getAdminConfig();
    const username = await generateUniqueUsername(fullName, adminCfg.username);
    const passwordHash = await bcrypt.hash(password, 10);

    const created = await store.createUser({
      fullName,
      email,
      username,
      passwordHash,
      role: 'customer',
    });

    const sessionUser = {
      id: String(created._id),
      fullName: created.fullName,
      email: created.email,
      username: created.username,
      role: 'customer',
    };

    // Start an authenticated session immediately so user redirects straight to the website
    const token = signSessionToken(sessionUser);
    res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());

    res.status(201).json({
      message: `Registration successful! Welcome, ${created.fullName}. Your username is @${created.username}.`,
      generatedUsername: created.username,
      user: sessionUser,
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        error: 'Already registered with this email address. Please log in.',
      });
    }
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const username = cleanText(req.body?.username, 60).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and Password are required.' });
    }

    // 1. Check predefined admin account securely from environment config
    const adminCfg = getAdminConfig();
    if (adminCfg.configured && username === adminCfg.username.toLowerCase()) {
      const adminOk = await bcrypt.compare(password, adminCfg.passwordHash);
      if (!adminOk) {
        return res.status(401).json({ error: 'Invalid username or password. Please try again.' });
      }
      const adminUser = {
        id: 'admin-root',
        username: adminCfg.username,
        fullName: 'Administrator',
        email: '',
        role: 'admin',
      };
      const token = signSessionToken(adminUser);
      res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());
      return res.json({
        message: 'Welcome back, Administrator!',
        user: adminUser,
      });
    }

    // 2. Check registered customer user
    const user = await store.findUserByUsername(username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password. Please try again.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid username or password. Please try again.' });
    }

    const sessionUser = {
      id: String(user._id),
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: 'customer',
    };
    const token = signSessionToken(sessionUser);
    res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());

    return res.json({
      message: `Welcome back, ${user.fullName}!`,
      user: sessionUser,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ message: 'Logged out successfully.' });
});

router.get('/me', (req, res) => {
  const token = extractToken(req);
  if (!token) {
    return res.json({ user: null });
  }
  try {
    const decoded = verifySessionToken(token);
    res.json({
      user: {
        id: decoded.id,
        username: decoded.username,
        fullName: decoded.fullName,
        email: decoded.email || '',
        role: decoded.role,
      },
    });
  } catch {
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.json({ user: null });
  }
});

export default router;
