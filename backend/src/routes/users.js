import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AREAS } from '../constants.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../utils/http.js';
import { normalizePhone } from '../utils/phone.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.active === '1') filter.active = true;
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const area = String(req.body.area || '').trim();
    const password = String(req.body.password || '');
    const role = req.body.role === 'worker' ? 'worker' : 'resident';
    const phone = normalizePhone(req.body.phone);
    if (name.length < 2) throw new HttpError(400, 'Enter the person\'s name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.');
    if (!phone) throw new HttpError(400, 'Enter a valid Kenyan phone number.');
    if (!AREAS.includes(area)) throw new HttpError(400, 'Choose a location in Garissa.');
    if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters.');
    const user = await User.create({
      name,
      email,
      phone,
      area,
      role,
      password: await bcrypt.hash(password, 10),
    });
    res.status(201).json({ user, message: role === 'worker' ? 'Worker account created.' : 'Resident account created.' });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) throw new HttpError(404, 'Person not found.');
    if (user.role === 'admin' && String(user._id) !== String(req.user._id)) {
      throw new HttpError(400, 'Administrator accounts are managed separately.');
    }
    if (req.body.active === false && String(user._id) === String(req.user._id)) {
      throw new HttpError(400, 'You cannot disable your own account.');
    }
    if (typeof req.body.active === 'boolean') user.active = req.body.active;
    if (req.body.role && user.role !== 'admin') {
      if (!['resident', 'worker'].includes(req.body.role)) throw new HttpError(400, 'Choose resident or worker.');
      user.role = req.body.role;
    }
    await user.save();
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;
