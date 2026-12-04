import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { usingMongo } from '../config/db.js';
import { User } from '../models/User.js';
import { MenuItem } from '../models/MenuItem.js';
import { Order } from '../models/Order.js';
import { Reservation } from '../models/Reservation.js';
import { PromoCode } from '../models/PromoCode.js';
import { Review } from '../models/Review.js';
import { Inquiry } from '../models/Inquiry.js';
import { INITIAL_MENU_ITEMS, INITIAL_PROMOS, INITIAL_REVIEWS } from './seedData.js';
import { getTodayDateStr, timesOverlap } from '../utils/helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_STORE_PATH = path.join(__dirname, 'local-store.json');

// Per-(date:tableNumber) async mutex chain to prevent simultaneous double-booking races
const tableLocks = new Map();

async function withTableLock(key, task) {
  const prev = tableLocks.get(key) || Promise.resolve();
  let release;
  const next = new Promise((resolve) => {
    release = resolve;
  });
  tableLocks.set(key, prev.then(() => next));
  await prev;
  try {
    return await task();
  } finally {
    release();
    if (tableLocks.get(key) === next) {
      tableLocks.delete(key);
    }
  }
}

export class ConflictError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 409;
  }
}

const defaultLocalData = () => ({
  users: [],
  menuItems: INITIAL_MENU_ITEMS.map((item, idx) => ({
    _id: `local-menu-${idx + 1}`,
    ...item,
  })),
  promos: INITIAL_PROMOS.map((p, idx) => ({
    _id: `local-promo-${idx + 1}`,
    ...p,
  })),
  reviews: INITIAL_REVIEWS.map((r, idx) => ({
    _id: `local-review-${idx + 1}`,
    ...r,
    createdAt: new Date().toISOString(),
  })),
  orders: [],
  reservations: [],
  inquiries: [],
});

async function readLocalStore() {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.users)) parsed.users = [];
    if (!Array.isArray(parsed.orders)) parsed.orders = [];
    if (!Array.isArray(parsed.reservations)) parsed.reservations = [];
    return parsed;
  } catch {
    const seeded = defaultLocalData();
    await writeLocalStore(seeded);
    return seeded;
  }
}

async function writeLocalStore(data) {
  await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export async function ensureSeeded() {
  if (usingMongo()) {
    const menuCount = await MenuItem.countDocuments();
    if (menuCount === 0) {
      await MenuItem.insertMany(INITIAL_MENU_ITEMS);
      console.log('[Seed] Inserted initial menu items into MongoDB.');
    }
    const promoCount = await PromoCode.countDocuments();
    if (promoCount === 0) {
      await PromoCode.insertMany(INITIAL_PROMOS);
      console.log('[Seed] Inserted initial promo codes into MongoDB.');
    }
    const reviewCount = await Review.countDocuments();
    if (reviewCount === 0) {
      await Review.insertMany(INITIAL_REVIEWS);
      console.log('[Seed] Inserted initial reviews into MongoDB.');
    }
    return;
  }

  await readLocalStore();
  console.log('[Seed] Local JSON store ready at server/data/local-store.json.');
}

export const store = {
  // Users
  async findUserByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized) return null;
    if (usingMongo()) {
      return User.findOne({ email: normalized }).lean();
    }
    const db = await readLocalStore();
    return db.users.find((u) => u.email === normalized) || null;
  },

  async findUserByUsername(username) {
    const normalized = String(username || '').trim().toLowerCase();
    if (!normalized) return null;
    if (usingMongo()) {
      return User.findOne({ username: normalized }).lean();
    }
    const db = await readLocalStore();
    return db.users.find((u) => u.username === normalized) || null;
  },

  async findUserById(id) {
    if (!id) return null;
    if (usingMongo()) {
      return User.findById(id).lean();
    }
    const db = await readLocalStore();
    return db.users.find((u) => String(u._id) === String(id)) || null;
  },

  async createUser(userData) {
    if (usingMongo()) {
      const created = await User.create(userData);
      return created.toObject();
    }
    const db = await readLocalStore();
    const record = {
      _id: `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...userData,
      createdAt: new Date().toISOString(),
    };
    db.users.unshift(record);
    await writeLocalStore(db);
    return record;
  },

  async getAllUsers() {
    if (usingMongo()) {
      return User.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean();
    }
    const db = await readLocalStore();
    return db.users.map(({ passwordHash: _ph, ...safe }) => safe);
  },

  // Menu CRUD
  async getMenuItems() {
    if (usingMongo()) {
      return MenuItem.find().sort({ featured: -1, popular: -1, name: 1 }).lean();
    }
    const db = await readLocalStore();
    return db.menuItems;
  },

  async findMenuBySlug(slug) {
    if (usingMongo()) {
      return MenuItem.findOne({ slug }).lean();
    }
    const db = await readLocalStore();
    return db.menuItems.find((item) => item.slug === slug) || null;
  },

  async createMenuItem(data) {
    if (usingMongo()) {
      const created = await MenuItem.create(data);
      return created.toObject();
    }
    const db = await readLocalStore();
    if (db.menuItems.some((m) => m.slug === data.slug)) {
      throw new ConflictError('A menu item with that name/slug already exists.');
    }
    const record = { _id: `local-menu-${Date.now()}`, ...data };
    db.menuItems.unshift(record);
    await writeLocalStore(db);
    return record;
  },

  async updateMenuItem(slug, updates) {
    if (usingMongo()) {
      return MenuItem.findOneAndUpdate({ slug }, updates, { new: true }).lean();
    }
    const db = await readLocalStore();
    const idx = db.menuItems.findIndex((m) => m.slug === slug);
    if (idx === -1) return null;
    db.menuItems[idx] = { ...db.menuItems[idx], ...updates };
    await writeLocalStore(db);
    return db.menuItems[idx];
  },

  async deleteMenuItem(slug) {
    if (usingMongo()) {
      return MenuItem.findOneAndDelete({ slug }).lean();
    }
    const db = await readLocalStore();
    const idx = db.menuItems.findIndex((m) => m.slug === slug);
    if (idx === -1) return null;
    const [removed] = db.menuItems.splice(idx, 1);
    await writeLocalStore(db);
    return removed;
  },

  async toggleMenuAvailability(slug) {
    if (usingMongo()) {
      const doc = await MenuItem.findOne({ slug });
      if (!doc) return null;
      doc.available = !doc.available;
      await doc.save();
      return doc.toObject();
    }
    const db = await readLocalStore();
    const item = db.menuItems.find((m) => m.slug === slug);
    if (!item) return null;
    item.available = !item.available;
    await writeLocalStore(db);
    return item;
  },

  // Promos
  async getActivePromos() {
    if (usingMongo()) {
      return PromoCode.find({ active: true }).lean();
    }
    const db = await readLocalStore();
    return db.promos.filter((p) => p.active);
  },

  async findPromoByCode(code) {
    const normalized = String(code || '').trim().toUpperCase();
    if (!normalized) return null;
    if (usingMongo()) {
      return PromoCode.findOne({ code: normalized }).lean();
    }
    const db = await readLocalStore();
    return db.promos.find((p) => p.code.toUpperCase() === normalized) || null;
  },

  // Orders
  async createOrder(orderData) {
    if (usingMongo()) {
      const created = await Order.create(orderData);
      return created.toObject();
    }
    const db = await readLocalStore();
    const record = {
      _id: `local-order-${Date.now()}`,
      ...orderData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.orders.unshift(record);
    await writeLocalStore(db);
    return record;
  },

  async getAllOrders() {
    if (usingMongo()) {
      return Order.find().sort({ createdAt: -1 }).lean();
    }
    const db = await readLocalStore();
    return db.orders;
  },

  async getOrdersByUser(userId) {
    if (usingMongo()) {
      return Order.find({ userId: String(userId) }).sort({ createdAt: -1 }).lean();
    }
    const db = await readLocalStore();
    return db.orders.filter((o) => String(o.userId) === String(userId));
  },

  async findOrderByCode(orderCode) {
    const normalized = String(orderCode || '').trim().toUpperCase();
    if (usingMongo()) {
      return Order.findOne({ orderCode: normalized }).lean();
    }
    const db = await readLocalStore();
    return db.orders.find((o) => o.orderCode.toUpperCase() === normalized) || null;
  },

  async updateOrderStatus(orderCode, status) {
    const normalized = String(orderCode || '').trim().toUpperCase();
    if (usingMongo()) {
      return Order.findOneAndUpdate({ orderCode: normalized }, { status }, { new: true }).lean();
    }
    const db = await readLocalStore();
    const order = db.orders.find((o) => o.orderCode.toUpperCase() === normalized);
    if (!order) return null;
    order.status = status;
    order.updatedAt = new Date().toISOString();
    await writeLocalStore(db);
    return order;
  },

  // Reservations (with concurrency-safe duplicate/overlap prevention)
  async getActiveReservationsByDate(date) {
    if (usingMongo()) {
      return Reservation.find({
        date,
        status: { $in: ['Pending', 'Confirmed'] },
      }).lean();
    }
    const db = await readLocalStore();
    return db.reservations.filter(
      (r) => r.date === date && (r.status === 'Pending' || r.status === 'Confirmed')
    );
  },

  async getAllReservations() {
    if (usingMongo()) {
      return Reservation.find().sort({ createdAt: -1 }).lean();
    }
    const db = await readLocalStore();
    return db.reservations;
  },

  async getReservationsByUser(userId) {
    if (usingMongo()) {
      return Reservation.find({ userId: String(userId) }).sort({ createdAt: -1 }).lean();
    }
    const db = await readLocalStore();
    return db.reservations.filter((r) => String(r.userId) === String(userId));
  },

  async createReservationSafely(resData) {
    const lockKey = `${resData.date}:${resData.tableNumber}`;
    return withTableLock(lockKey, async () => {
      const duration = resData.durationMinutes || 60;

      if (usingMongo()) {
        const existing = await Reservation.find({
          date: resData.date,
          tableNumber: resData.tableNumber,
          status: { $in: ['Pending', 'Confirmed'] },
        }).lean();

        const hasOverlap = existing.some((b) =>
          timesOverlap(resData.time, duration, b.time, b.durationMinutes || 60)
        );
        if (hasOverlap) {
          throw new ConflictError(
            'Sorry, this table is already booked for the selected time. Please select another table or time.'
          );
        }

        try {
          const created = await Reservation.create(resData);
          return created.toObject();
        } catch (err) {
          if (err?.code === 11000) {
            throw new ConflictError(
              'Sorry, this table is already booked for the selected time. Please select another table or time.'
            );
          }
          throw err;
        }
      }

      const db = await readLocalStore();
      const existing = db.reservations.filter(
        (r) =>
          r.date === resData.date &&
          r.tableNumber === resData.tableNumber &&
          (r.status === 'Pending' || r.status === 'Confirmed')
      );

      const hasOverlap = existing.some((b) =>
        timesOverlap(resData.time, duration, b.time, b.durationMinutes || 60)
      );
      if (hasOverlap) {
        throw new ConflictError(
          'Sorry, this table is already booked for the selected time. Please select another table or time.'
        );
      }

      const record = {
        _id: `local-res-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        ...resData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.reservations.unshift(record);
      await writeLocalStore(db);
      return record;
    });
  },

  async findReservationByCode(bookingCode) {
    const normalized = String(bookingCode || '').trim().toUpperCase();
    if (usingMongo()) {
      return Reservation.findOne({ bookingCode: normalized }).lean();
    }
    const db = await readLocalStore();
    return db.reservations.find((r) => r.bookingCode.toUpperCase() === normalized) || null;
  },

  async updateReservationStatus(bookingCode, status) {
    const normalized = String(bookingCode || '').trim().toUpperCase();
    if (usingMongo()) {
      return Reservation.findOneAndUpdate(
        { bookingCode: normalized },
        { status },
        { new: true }
      ).lean();
    }
    const db = await readLocalStore();
    const found = db.reservations.find((r) => r.bookingCode.toUpperCase() === normalized);
    if (!found) return null;
    found.status = status;
    found.updatedAt = new Date().toISOString();
    await writeLocalStore(db);
    return found;
  },

  // Reviews
  async getReviews() {
    if (usingMongo()) {
      return Review.find().sort({ createdAt: -1 }).limit(20).lean();
    }
    const db = await readLocalStore();
    return db.reviews.slice(0, 20);
  },

  async createReview(reviewData) {
    if (usingMongo()) {
      const created = await Review.create(reviewData);
      return created.toObject();
    }
    const db = await readLocalStore();
    const record = {
      _id: `local-review-${Date.now()}`,
      ...reviewData,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(record);
    await writeLocalStore(db);
    return record;
  },

  // Inquiries
  async createInquiry(inquiryData) {
    if (usingMongo()) {
      const created = await Inquiry.create(inquiryData);
      return created.toObject();
    }
    const db = await readLocalStore();
    const record = {
      _id: `local-inq-${Date.now()}`,
      ...inquiryData,
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(record);
    await writeLocalStore(db);
    return record;
  },

  // Admin Overview Stats (always computed live from stored records)
  async getAdminStats() {
    const today = getTodayDateStr();
    const [users, bookings, orders] = await Promise.all([
      this.getAllUsers(),
      this.getAllReservations(),
      this.getAllOrders(),
    ]);

    const todayBookings = bookings.filter(
      (b) => b.date === today && (b.status === 'Pending' || b.status === 'Confirmed')
    ).length;
    const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const totalRevenue = Number(
      orders
        .filter((o) => o.status === 'Completed')
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0)
        .toFixed(2)
    );

    return {
      totalUsers: users.length,
      totalBookings: bookings.length,
      todayBookings,
      pendingBookings,
      totalOrders: orders.length,
      pendingOrders,
      totalRevenue,
    };
  },
};
