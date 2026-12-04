import crypto from 'node:crypto';

export const ALLOWED_SIZES = {
  Small: 0,
  Medium: 0.5,
  Large: 1.0,
};

export const ALLOWED_BEANS = [
  'Masala Chai (Fresh Ginger & Cardamom)',
  'Classic Cappuccino (Steamed Milk Foam)',
  'Classic Filter Coffee (Mild Roast)',
  'Ginger Lemon Tea (Herbal)',
];

export const ALLOWED_MILKS = [
  'Regular Milk',
  'Oat Milk',
  'Almond Milk',
  'No Milk (Plain)',
];

export const ALLOWED_SWEETENERS = [
  'No Sugar',
  'Natural Jaggery',
  'Raw Honey',
];

export const TABLES = [
  { tableNumber: 'T1', capacity: 2, zone: 'Window Two-Top' },
  { tableNumber: 'T2', capacity: 2, zone: 'Cozy Corner Booth' },
  { tableNumber: 'T3', capacity: 4, zone: 'Main Café Floor' },
  { tableNumber: 'T4', capacity: 4, zone: 'Study & Work Table' },
  { tableNumber: 'T5', capacity: 6, zone: 'Family Lounge Table' },
  { tableNumber: 'T6', capacity: 1, zone: 'Quiet Focus Pod' },
];

export const TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
];

export function generateCode(prefix) {
  const random = crypto.randomBytes(2).toString('hex').toUpperCase();
  const digits = crypto.randomInt(10, 99);
  return `${prefix}-${random}${digits}`;
}

export function cleanText(value, maxLen = 120) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>]/g, '')
    .replace(/\$/g, '')
    .trim()
    .slice(0, maxLen);
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function buildUsernameBase(fullName) {
  const cleaned = String(fullName || 'guest')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  return (cleaned.slice(0, 10) || 'guest');
}

export function timeToMinutes(timeStr) {
  if (typeof timeStr !== 'string' || !/^\d{2}:\d{2}$/.test(timeStr)) return -1;
  const [h, m] = timeStr.split(':').map(Number);
  if (h < 0 || h > 23 || m < 0 || m > 59) return -1;
  return h * 60 + m;
}

/**
 * Checks whether two bookings [startA, startA+durA) and [startB, startB+durB) overlap.
 */
export function timesOverlap(startA, durA, startB, durB) {
  const a0 = timeToMinutes(startA);
  const b0 = timeToMinutes(startB);
  if (a0 < 0 || b0 < 0) return true;
  const a1 = a0 + (durA || 60);
  const b1 = b0 + (durB || 60);
  return a0 < b1 && a1 > b0;
}

export function calculateCustomBrewPrice(spec) {
  const size = ALLOWED_SIZES[spec?.size] !== undefined ? spec.size : 'Medium';
  const milk = ALLOWED_MILKS.includes(spec?.milk) ? spec.milk : 'Regular Milk';
  const bean = ALLOWED_BEANS.includes(spec?.bean) ? spec.bean : ALLOWED_BEANS[0];
  const sweetener = ALLOWED_SWEETENERS.includes(spec?.sweetener) ? spec.sweetener : 'No Sugar';
  const parsedStrength = Number(spec?.strength);
  const strength = Number.isInteger(parsedStrength) && parsedStrength >= 1 && parsedStrength <= 3 ? parsedStrength : 2;

  let price = 2.5;
  price += ALLOWED_SIZES[size];
  if (milk === 'Oat Milk' || milk === 'Almond Milk') price += 0.5;
  if (sweetener !== 'No Sugar') price += 0.25;
  if (strength === 3) price += 0.25;

  return {
    unitPrice: Number(Math.max(2.0, price).toFixed(2)),
    normalizedSpec: { size, bean, milk, sweetener, strength },
  };
}

export function evaluatePromo(promo, subtotal) {
  if (!promo || !promo.active) {
    return { valid: false, reason: 'Promo code not found or inactive.' };
  }
  if (subtotal < (promo.minSubtotal || 0)) {
    return {
      valid: false,
      reason: `Minimum order of $${promo.minSubtotal.toFixed(2)} required for ${promo.code}.`,
    };
  }
  if (promo.discountType === 'percent') {
    const discount = Number(((subtotal * promo.discountValue) / 100).toFixed(2));
    return {
      valid: true,
      discount,
      bonusItem: '',
      message: `${promo.discountValue}% discount applied (-$${discount.toFixed(2)}).`,
    };
  }
  if (promo.discountType === 'free_item') {
    return {
      valid: true,
      discount: 0,
      bonusItem: promo.freeItemName || 'Butter Croissant',
      message: `Complimentary ${promo.freeItemName || 'pastry'} added to your pickup order!`,
    };
  }
  return { valid: false, reason: 'Unsupported promo type.' };
}

export function getTodayDateStr() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

export function isValidFutureOrTodayDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  return dateStr >= getTodayDateStr();
}
