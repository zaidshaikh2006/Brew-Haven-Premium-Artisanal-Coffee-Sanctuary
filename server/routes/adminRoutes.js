import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ConflictError, store } from '../data/storeAdapter.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';
import {
  TABLES,
  TIME_SLOTS,
  cleanText,
  getTodayDateStr,
  slugify,
  timesOverlap,
} from '../utils/helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `food-${Date.now()}-${Math.floor(Math.random() * 10000)}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : new Error('Only JPG, PNG, and WebP images up to 2MB are allowed.'), ok);
  },
});

const router = Router();
router.use(requireAuth, requireAdmin);

const VALID_CATEGORIES = ['hot-drinks', 'cold-drinks', 'savory', 'bakery'];
const VALID_ORDER_STATUSES = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
const VALID_BOOKING_STATUSES = ['Pending', 'Confirmed', 'Rejected', 'Cancelled'];

// Overview Stats
router.get('/stats', async (req, res, next) => {
  try {
    const stats = await store.getAdminStats();
    res.json({ stats });
  } catch (err) {
    next(err);
  }
});

// Registered Users List (sanitized)
router.get('/users', async (req, res, next) => {
  try {
    const users = await store.getAllUsers();
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

// Table Bookings & Table Occupancy Snapshot
router.get('/bookings', async (req, res, next) => {
  try {
    const date = cleanText(req.query?.date, 20) || getTodayDateStr();
    const time = cleanText(req.query?.time, 10) || '10:00';
    const [bookings, activeOnDate] = await Promise.all([
      store.getAllReservations(),
      store.getActiveReservationsByDate(date),
    ]);

    const tables = TABLES.map((t) => {
      const tableBookings = activeOnDate.filter((b) => b.tableNumber === t.tableNumber);
      const currentBooking = tableBookings.find((b) =>
        timesOverlap(time, 60, b.time, b.durationMinutes || 60)
      );
      return {
        ...t,
        occupied: Boolean(currentBooking),
        occupiedBy: currentBooking ? currentBooking.customerName : '',
        bookingCode: currentBooking ? currentBooking.bookingCode : '',
        bookingStatus: currentBooking ? currentBooking.status : '',
        bookedTimes: tableBookings.map((b) => b.time).sort(),
      };
    });

    res.json({ bookings, tables, date, time, timeSlots: TIME_SLOTS });
  } catch (err) {
    next(err);
  }
});

router.patch('/bookings/:code', async (req, res, next) => {
  try {
    const code = cleanText(req.params.code, 20).toUpperCase();
    const status = cleanText(req.body?.status, 20);
    if (!VALID_BOOKING_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status.' });
    }
    const updated = await store.updateReservationStatus(code, status);
    if (!updated) {
      return res.status(404).json({ error: 'Booking not found.' });
    }
    res.json({ reservation: updated });
  } catch (err) {
    next(err);
  }
});

// Food Orders Management
router.get('/orders', async (req, res, next) => {
  try {
    const orders = await store.getAllOrders();
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.patch('/orders/:code/status', async (req, res, next) => {
  try {
    const code = cleanText(req.params.code, 20).toUpperCase();
    const status = cleanText(req.body?.status, 20);
    if (!VALID_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }
    const updated = await store.updateOrderStatus(code, status);
    if (!updated) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    res.json({ order: updated });
  } catch (err) {
    next(err);
  }
});

// Food Image Upload
router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please attach a JPG, PNG, or WebP image file.' });
  }
  res.status(201).json({ imageUrl: `/uploads/${req.file.filename}` });
});

// Food Management CRUD
router.get('/menu', async (req, res, next) => {
  try {
    const items = await store.getMenuItems();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/menu', async (req, res, next) => {
  try {
    const name = cleanText(req.body?.name, 80);
    const desc = cleanText(req.body?.desc, 260);
    const price = Number(req.body?.price);
    const category = cleanText(req.body?.category, 30);
    const image = String(req.body?.image || '').trim();
    const available = req.body?.available !== false;
    const popular = Boolean(req.body?.popular);
    const featured = Boolean(req.body?.featured);
    const dietary = Array.isArray(req.body?.dietary)
      ? req.body.dietary.filter((d) =>
          ['vegan', 'gluten-free', 'caffeine-free', 'dairy-free'].includes(d)
        )
      : [];

    if (!name || !desc) {
      return res.status(400).json({ error: 'Food name and description are required.' });
    }
    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ error: 'Price must be greater than zero.' });
    }
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Invalid category selected.' });
    }
    if (!image || (!image.startsWith('/images/') && !image.startsWith('/uploads/') && !image.startsWith('https://'))) {
      return res.status(400).json({ error: 'Please select or upload a valid food image.' });
    }

    const slug = slugify(name) || `item-${Date.now()}`;
    const item = await store.createMenuItem({
      slug,
      name,
      desc,
      price: Number(price.toFixed(2)),
      category,
      image,
      available,
      popular,
      featured,
      badge: featured ? 'Featured' : '',
      dietary,
      flavorProfile: { body: 'Fresh', sweetness: 'Balanced', acid: 'Smooth' },
    });

    res.status(201).json({ item });
  } catch (err) {
    if (err instanceof ConflictError || err?.code === 11000) {
      return res.status(409).json({ error: 'A food item with this name already exists.' });
    }
    next(err);
  }
});

router.put('/menu/:slug', async (req, res, next) => {
  try {
    const slug = cleanText(req.params.slug, 80);
    const existing = await store.findMenuBySlug(slug);
    if (!existing) {
      return res.status(404).json({ error: 'Food item not found.' });
    }

    const name = cleanText(req.body?.name, 80) || existing.name;
    const desc = cleanText(req.body?.desc, 260) || existing.desc;
    const price = req.body?.price !== undefined ? Number(req.body.price) : existing.price;
    const category = VALID_CATEGORIES.includes(req.body?.category)
      ? req.body.category
      : existing.category;
    const image = String(req.body?.image || existing.image).trim();
    const available =
      typeof req.body?.available === 'boolean' ? req.body.available : existing.available;
    const dietary = Array.isArray(req.body?.dietary)
      ? req.body.dietary.filter((d) =>
          ['vegan', 'gluten-free', 'caffeine-free', 'dairy-free'].includes(d)
        )
      : existing.dietary;

    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ error: 'Price must be greater than zero.' });
    }

    const updated = await store.updateMenuItem(slug, {
      name,
      desc,
      price: Number(price.toFixed(2)),
      category,
      image,
      available,
      dietary,
    });
    res.json({ item: updated });
  } catch (err) {
    next(err);
  }
});

router.patch('/menu/:slug/availability', async (req, res, next) => {
  try {
    const slug = cleanText(req.params.slug, 80);
    const updated = await store.toggleMenuAvailability(slug);
    if (!updated) {
      return res.status(404).json({ error: 'Food item not found.' });
    }
    res.json({ item: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/menu/:slug', async (req, res, next) => {
  try {
    const slug = cleanText(req.params.slug, 80);
    const deleted = await store.deleteMenuItem(slug);
    if (!deleted) {
      return res.status(404).json({ error: 'Food item not found.' });
    }
    res.json({ deleted });
  } catch (err) {
    next(err);
  }
});

export default router;
