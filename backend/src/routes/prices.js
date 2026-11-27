import { Router } from 'express';
import { WastePrice } from '../models/WastePrice.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../utils/http.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' && req.query.all === '1' ? {} : { active: true };
    const prices = await WastePrice.find(filter).sort({ createdAt: 1 });
    res.json({ prices });
  } catch (err) {
    next(err);
  }
});

function readPrice(body) {
  const name = String(body.name || '').trim();
  const description = String(body.description || '').trim();
  const unit = String(body.unit || '').trim().toLowerCase();
  const price = Number(body.price);
  if (name.length < 2) throw new HttpError(400, 'Enter the waste type name.');
  if (!unit) throw new HttpError(400, 'Enter a unit, such as bag or load.');
  if (!Number.isFinite(price) || price < 1 || price > 100000) {
    throw new HttpError(400, 'Enter a price between 1 and 100,000 shillings.');
  }
  return { name, description, unit, price: Math.round(price) };
}

router.post('/', requireRole('admin'), async (req, res, next) => {
  try {
    const price = await WastePrice.create(readPrice(req.body));
    res.status(201).json({ price });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireRole('admin'), async (req, res, next) => {
  try {
    const price = await WastePrice.findById(req.params.id);
    if (!price) throw new HttpError(404, 'Price not found.');
    Object.assign(price, readPrice(req.body));
    if (typeof req.body.active === 'boolean') price.active = req.body.active;
    await price.save();
    res.json({ price });
  } catch (err) {
    next(err);
  }
});

export default router;
