import { Router } from 'express';
import { store } from '../data/storeAdapter.js';
import { cleanText, generateCode } from '../utils/helpers.js';

const router = Router();
const VALID_SUBJECTS = ['Feedback', 'Catering', 'Roastery Question', 'Accessibility'];

router.post('/', async (req, res, next) => {
  try {
    const alias = cleanText(req.body?.alias, 40) || 'Anonymous Guest';
    const subject = VALID_SUBJECTS.includes(req.body?.subject)
      ? req.body.subject
      : 'Feedback';
    const message = cleanText(req.body?.message, 600);

    if (!message || message.length < 5) {
      return res.status(400).json({ error: 'Please enter a brief message (at least 5 characters).' });
    }

    const inquiry = await store.createInquiry({
      referenceCode: generateCode('MSG'),
      alias,
      subject,
      message,
    });

    res.status(201).json({
      referenceCode: inquiry.referenceCode,
      subject: inquiry.subject,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
