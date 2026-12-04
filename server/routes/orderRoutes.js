import { Router } from 'express';
import { store } from '../data/storeAdapter.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  calculateCustomBrewPrice,
  cleanText,
  evaluatePromo,
  generateCode,
} from '../utils/helpers.js';

const router = Router();
const VALID_PREP_TIMES = ['10 Minutes', '20 Minutes', '30 Minutes'];

// Logged-in customer's own order history
router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const orders = await store.getOrdersByUser(req.user.id);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// Lookup specific order (only owner or admin)
router.get('/:code', requireAuth, async (req, res, next) => {
  try {
    const code = cleanText(req.params.code, 20).toUpperCase();
    const order = await store.findOrderByCode(code);
    if (!order) {
      return res.status(404).json({ error: 'Order code not found.' });
    }
    if (req.user.role !== 'admin' && String(order.userId) !== String(req.user.id)) {
      return res.status(403).json({ error: 'You are not authorized to view this order.' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

// Place a new food order (authenticated user required)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const pickupAlias = cleanText(req.body?.pickupAlias, 40) || req.user.fullName;
    const prepTime = VALID_PREP_TIMES.includes(req.body?.prepTime)
      ? req.body.prepTime
      : '10 Minutes';
    const notes = cleanText(req.body?.notes, 200);
    const promoInput = cleanText(req.body?.promoCode, 30).toUpperCase();
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (rawItems.length === 0 || rawItems.length > 20) {
      return res.status(400).json({ error: 'Please include between 1 and 20 items in your order.' });
    }

    const validatedItems = [];
    let subtotal = 0;

    for (const entry of rawItems) {
      const qty = Number(entry?.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
        return res.status(400).json({ error: 'Item quantity must be between 1 and 20.' });
      }

      if (entry?.isCustomBrew) {
        const { unitPrice, normalizedSpec } = calculateCustomBrewPrice(entry.customSpec);
        const baseShort = normalizedSpec.bean.split(' (')[0];
        validatedItems.push({
          slug: 'custom-brew',
          name: `Custom ${normalizedSpec.size} ${baseShort}`,
          unitPrice,
          quantity: qty,
          image: '/images/food/cappuccino.jpg',
          isCustomBrew: true,
          customSpec: normalizedSpec,
        });
        subtotal += unitPrice * qty;
      } else {
        const slug = cleanText(entry?.slug, 80);
        const menuItem = await store.findMenuBySlug(slug);
        if (!menuItem || !menuItem.available) {
          return res.status(400).json({
            error: `Item "${slug || 'unknown'}" is currently unavailable.`,
          });
        }
        validatedItems.push({
          slug: menuItem.slug,
          name: menuItem.name,
          unitPrice: menuItem.price,
          quantity: qty,
          image: menuItem.image || '',
          isCustomBrew: false,
        });
        subtotal += menuItem.price * qty;
      }
    }

    subtotal = Number(subtotal.toFixed(2));
    let discount = 0;
    let bonusItem = '';
    let appliedPromo = '';

    if (promoInput) {
      const promo = await store.findPromoByCode(promoInput);
      const promoResult = evaluatePromo(promo, subtotal);
      if (!promoResult.valid) {
        return res.status(400).json({ error: promoResult.reason });
      }
      discount = promoResult.discount;
      bonusItem = promoResult.bonusItem;
      appliedPromo = promo.code;
    }

    const total = Number(Math.max(0, subtotal - discount).toFixed(2));
    const order = await store.createOrder({
      orderCode: generateCode('RH'),
      userId: String(req.user.id),
      customerName: req.user.fullName,
      customerUsername: req.user.username,
      customerEmail: req.user.email || '',
      pickupAlias,
      prepTime,
      notes,
      items: validatedItems,
      promoCode: appliedPromo,
      subtotal,
      discount,
      total,
      bonusItem,
      paymentMethod: 'Pay at Counter',
      status: 'Pending',
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// Cancel an order (owner or admin)
router.delete('/:code', requireAuth, async (req, res, next) => {
  try {
    const code = cleanText(req.params.code, 20).toUpperCase();
    const existing = await store.findOrderByCode(code);
    if (!existing) {
      return res.status(404).json({ error: 'Order code not found.' });
    }
    if (req.user.role !== 'admin' && String(existing.userId) !== String(req.user.id)) {
      return res.status(403).json({ error: 'You are not authorized to cancel this order.' });
    }
    if (existing.status === 'Completed') {
      return res.status(400).json({ error: 'Completed orders cannot be cancelled.' });
    }
    if (existing.status === 'Cancelled') {
      return res.json({ order: existing });
    }
    const cancelled = await store.updateOrderStatus(code, 'Cancelled');
    res.json({ order: cancelled });
  } catch (err) {
    next(err);
  }
});

export default router;
