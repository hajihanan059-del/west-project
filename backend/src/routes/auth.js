import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AREAS } from '../constants.js';
import { normalizePhone } from '../utils/phone.js';
import { HttpError } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function sign(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

function readAccount(body, { passwordRequired = true } = {}) {
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const area = String(body.area || '').trim();
  const password = String(body.password || '');
  const phone = normalizePhone(body.phone);
  if (name.length < 2) throw new HttpError(400, 'Enter your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  if (!phone) throw new HttpError(400, 'Enter a valid Kenyan phone number, for example 0712 345 678.');
  if (!AREAS.includes(area)) throw new HttpError(400, 'Choose a location in Garissa.');
  if (passwordRequired && password.length < 6) {
    throw new HttpError(400, 'Password must be at least 6 characters.');
  }
  return { name, email, area, password, phone };
}

router.post('/register', async (req, res, next) => {
  try {
    const data = readAccount(req.body);
    const password = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      name: data.name,
      email: data.email,
      phone: data.phone,
      area: data.area,
      password,
      role: 'resident',
    });
    res.status(201).json({ token: sign(user), user });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const user = await User.findOne({ email });
    if (!user) throw new HttpError(401, 'Incorrect email or password.');
    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new HttpError(401, 'Incorrect email or password.');
    if (!user.active) throw new HttpError(403, 'This account is disabled. Contact an administrator.');
    res.json({ token: sign(user), user });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
