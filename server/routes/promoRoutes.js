import { Router } from 'express';
import { store } from '../data/storeAdapter.js';
import { cleanText, evaluatePromo } from '../utils/helpers.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const promos = await store.getActivePromos();
    res.json({ promos });
  } catch (err) {
    next(err);
  }
});

router.post('/validate', async (req, res, next) => {
  try {
    const code = cleanText(req.body?.code, 30).toUpperCase();
    const subtotal = Number(req.body?.subtotal) || 0;
    const promo = await store.findPromoByCode(code);
    const result = evaluatePromo(promo, subtotal);
    if (!result.valid) {
      return res.status(400).json({ error: result.reason });
    }
    res.json({
      code: promo.code,
      ...result,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
