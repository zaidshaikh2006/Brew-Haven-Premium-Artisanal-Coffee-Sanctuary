import { Router } from 'express';
import { ConflictError, store } from '../data/storeAdapter.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  TABLES,
  TIME_SLOTS,
  cleanText,
  generateCode,
  isValidFutureOrTodayDate,
  timesOverlap,
} from '../utils/helpers.js';

const router = Router();

// Public availability check for a date & time: shows occupied vs available tables (no PII)
router.get('/availability', async (req, res, next) => {
  try {
    const date = cleanText(req.query?.date, 20);
    const time = cleanText(req.query?.time, 10) || '10:00';
    if (!isValidFutureOrTodayDate(date)) {
      return res.status(400).json({ error: 'Please select today or a future date (YYYY-MM-DD).' });
    }
    if (!TIME_SLOTS.includes(time)) {
      return res.status(400).json({ error: 'Please choose a valid time slot.' });
    }

    const activeOnDate = await store.getActiveReservationsByDate(date);
    const tables = TABLES.map((t) => {
      const tableBookings = activeOnDate.filter((b) => b.tableNumber === t.tableNumber);
      const conflict = tableBookings.some((b) =>
        timesOverlap(time, 60, b.time, b.durationMinutes || 60)
      );
      const bookedTimes = tableBookings.map((b) => b.time).sort();
      return {
        ...t,
        available: !conflict,
        bookedTimes,
      };
    });

    res.json({ date, time, timeSlots: TIME_SLOTS, tables });
  } catch (err) {
    next(err);
  }
});

// Logged-in user's own bookings
router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const reservations = await store.getReservationsByUser(req.user.id);
    res.json({ reservations });
  } catch (err) {
    next(err);
  }
});

// Lookup booking by code (owner or admin only)
router.get('/:code', requireAuth, async (req, res, next) => {
  try {
    const code = cleanText(req.params.code, 20).toUpperCase();
    const reservation = await store.findReservationByCode(code);
    if (!reservation) {
      return res.status(404).json({ error: 'Booking code not found.' });
    }
    if (req.user.role !== 'admin' && String(reservation.userId) !== String(req.user.id)) {
      return res.status(403).json({ error: 'You are not authorized to view this reservation.' });
    }
    res.json({ reservation });
  } catch (err) {
    next(err);
  }
});

// Create table reservation (protected + atomic duplicate booking prevention)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const tableNumber = cleanText(req.body?.tableNumber, 10).toUpperCase();
    const date = cleanText(req.body?.date, 20);
    const time = cleanText(req.body?.time, 10);
    const guests = Number(req.body?.guests);
    const contactInfo = cleanText(req.body?.contactInfo, 40);
    const guestLabel = cleanText(req.body?.guestLabel, 40) || req.user.fullName;

    const tableDef = TABLES.find((t) => t.tableNumber === tableNumber);
    if (!tableDef) {
      return res.status(400).json({ error: 'Please select a valid table (T1–T6).' });
    }
    if (!isValidFutureOrTodayDate(date)) {
      return res.status(400).json({ error: 'Reservation date must be today or in the future.' });
    }
    if (!TIME_SLOTS.includes(time)) {
      return res.status(400).json({ error: 'Please choose a valid operating time slot.' });
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > tableDef.capacity) {
      return res.status(400).json({
        error: `${tableDef.tableNumber} (${tableDef.zone}) seats up to ${tableDef.capacity} guest(s).`,
      });
    }

    const reservation = await store.createReservationSafely({
      bookingCode: generateCode('RES'),
      userId: String(req.user.id),
      customerName: req.user.fullName,
      customerEmail: req.user.email || '',
      contactInfo: contactInfo || req.user.email || 'In-App Account',
      guestLabel,
      tableNumber: tableDef.tableNumber,
      date,
      time,
      durationMinutes: 60,
      guests,
      zone: tableDef.zone,
      status: 'Pending',
    });

    res.status(201).json({ reservation });
  } catch (err) {
    if (err instanceof ConflictError) {
      return res.status(409).json({ error: err.message });
    }
    next(err);
  }
});

// Cancel reservation (owner or admin)
router.delete('/:code', requireAuth, async (req, res, next) => {
  try {
    const code = cleanText(req.params.code, 20).toUpperCase();
    const existing = await store.findReservationByCode(code);
    if (!existing) {
      return res.status(404).json({ error: 'Booking code not found.' });
    }
    if (req.user.role !== 'admin' && String(existing.userId) !== String(req.user.id)) {
      return res.status(403).json({ error: 'You are not authorized to cancel this reservation.' });
    }
    const cancelled = await store.updateReservationStatus(code, 'Cancelled');
    res.json({ reservation: cancelled });
  } catch (err) {
    next(err);
  }
});

export default router;
