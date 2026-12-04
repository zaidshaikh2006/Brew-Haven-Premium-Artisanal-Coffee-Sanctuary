import { Router } from 'express';
import { store } from '../data/storeAdapter.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const items = await store.getMenuItems();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

export default router;
