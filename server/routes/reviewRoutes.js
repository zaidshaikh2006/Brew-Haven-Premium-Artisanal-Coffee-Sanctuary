import { Router } from 'express';
import { store } from '../data/storeAdapter.js';
import { cleanText } from '../utils/helpers.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const reviews = await store.getReviews();
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const alias = cleanText(req.body?.alias, 40) || 'Coffee Guest';
    const roleLabel = cleanText(req.body?.roleLabel, 40) || 'Sanctuary Visitor';
    const quote = cleanText(req.body?.quote, 400);
    const rating = Number(req.body?.rating);

    if (!quote || quote.length < 10) {
      return res.status(400).json({ error: 'Please write at least 10 characters for your review.' });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }

    const review = await store.createReview({
      alias,
      roleLabel,
      rating,
      quote,
    });

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

export default router;
