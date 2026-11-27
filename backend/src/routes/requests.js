import fs from 'fs/promises';
import mongoose from 'mongoose';
import { Router } from 'express';
import { CollectionRequest } from '../models/CollectionRequest.js';
import { WastePrice } from '../models/WastePrice.js';
import { Payment } from '../models/Payment.js';
import { User } from '../models/User.js';
import { AREAS, NEXT_STATUS, REQUEST_STATUSES, STATUS_LABEL } from '../constants.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadPhoto } from '../middleware/upload.js';
import { HttpError } from '../utils/http.js';
import { normalizePhone } from '../utils/phone.js';

const router = Router();

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function nextCode() {
  for (let extra = 0; extra < 6; extra += 1) {
    const count = await CollectionRequest.countDocuments();
    const code = `WC-${String(count + 1 + extra).padStart(5, '0')}`;
    const exists = await CollectionRequest.exists({ code });
    if (!exists) return code;
  }
  return `WC-${Date.now().toString().slice(-8)}`;
}

function sameId(a, b) {
  if (!a || !b) return false;
  return String(a._id || a) === String(b._id || b);
}

function canView(user, request) {
  if (user.role === 'admin') return true;
  if (user.role === 'resident') return sameId(request.resident, user._id);
  if (user.role === 'worker') return sameId(request.worker, user._id);
  return false;
}

const populate = [
  { path: 'resident', select: 'name phone email area' },
  { path: 'worker', select: 'name phone area' },
];

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'resident') filter.resident = req.user._id;
    if (req.user.role === 'worker') {
      filter.worker = req.user._id;
      if (req.query.open === '1') filter.status = { $ne: 'completed' };
      if (req.query.done === '1') filter.status = 'completed';
    }
    if (req.query.status && REQUEST_STATUSES.includes(req.query.status)) filter.status = req.query.status;
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
    if (req.query.area && AREAS.includes(req.query.area)) filter.area = req.query.area;
    if (req.query.q) {
      const pattern = new RegExp(escapeRegex(req.query.q), 'i');
      filter.$or = [{ code: pattern }, { landmark: pattern }, { wasteName: pattern }, { area: pattern }];
    }
    const requests = await CollectionRequest.find(filter)
      .populate(populate)
      .sort({ createdAt: -1 })
      .limit(300);
    res.json({ requests });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireRole('resident'), uploadPhoto, async (req, res, next) => {
  try {
    if (!req.file) throw new HttpError(400, 'Please upload a photo of the waste.');
    try {
      if (!mongoose.isValidObjectId(req.body.wastePriceId)) throw new HttpError(400, 'Choose a waste type.');
      const price = await WastePrice.findOne({ _id: req.body.wastePriceId, active: true });
      if (!price) throw new HttpError(400, 'Choose a waste type.');
      const quantity = Number(req.body.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
        throw new HttpError(400, 'Quantity must be a whole number from 1 to 100.');
      }
      const area = String(req.body.area || '').trim();
      const landmark = String(req.body.landmark || '').trim();
      const notes = String(req.body.notes || '').trim();
      if (!AREAS.includes(area)) throw new HttpError(400, 'Choose a location in Garissa.');
      if (landmark.length < 3) throw new HttpError(400, 'Add a landmark so the worker can find you.');
      if (notes.length > 500) throw new HttpError(400, 'Notes must be 500 characters or fewer.');
      const contactPhone = normalizePhone(req.body.contactPhone || req.user.phone);
      if (!contactPhone) throw new HttpError(400, 'Enter a valid contact phone number.');

      let lat;
      let lng;
      if (req.body.lat !== undefined && req.body.lat !== '') lat = Number(req.body.lat);
      if (req.body.lng !== undefined && req.body.lng !== '') lng = Number(req.body.lng);
      if (lat !== undefined && (Number.isNaN(lat) || lat < -90 || lat > 90)) {
        throw new HttpError(400, 'Latitude looks invalid.');
      }
      if (lng !== undefined && (Number.isNaN(lng) || lng < -180 || lng > 180)) {
        throw new HttpError(400, 'Longitude looks invalid.');
      }
      if ((lat === undefined) !== (lng === undefined)) {
        throw new HttpError(400, 'Provide both latitude and longitude, or neither.');
      }

      const fee = Math.round(price.price * quantity);
      const request = await CollectionRequest.create({
        code: await nextCode(),
        resident: req.user._id,
        wastePrice: price._id,
        wasteName: price.name,
        unit: price.unit,
        unitPrice: price.price,
        quantity,
        fee,
        area,
        landmark,
        notes,
        contactPhone,
        lat,
        lng,
        photo: `/uploads/${req.file.filename}`,
        status: 'pending',
        paymentStatus: 'unpaid',
        timeline: [
          {
            status: 'pending',
            note: 'Request submitted',
            at: new Date(),
            by: req.user._id,
            byName: req.user.name,
          },
        ],
      });
      const saved = await request.populate(populate);
      res.status(201).json({ request: saved });
    } catch (err) {
      await fs.unlink(req.file.path).catch(() => {});
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const request = await CollectionRequest.findById(req.params.id).populate(populate);
    if (!request || !canView(req.user, request)) throw new HttpError(404, 'Request not found.');
    const payments = await Payment.find({ request: request._id }).sort({ createdAt: -1 });
    res.json({ request, payments });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/assign', requireRole('admin'), async (req, res, next) => {
  try {
    const request = await CollectionRequest.findById(req.params.id);
    if (!request) throw new HttpError(404, 'Request not found.');
    if (request.status === 'completed') throw new HttpError(400, 'This request is already completed.');
    const worker = await User.findOne({ _id: req.body.workerId, role: 'worker', active: true });
    if (!worker) throw new HttpError(400, 'Choose an active collection worker.');
    request.worker = worker._id;
    if (request.status === 'pending') request.status = 'assigned';
    request.timeline.push({
      status: request.status,
      note: `Assigned to ${worker.name}`,
      at: new Date(),
      by: req.user._id,
      byName: req.user.name,
    });
    await request.save();
    res.json({ request: await request.populate(populate) });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', requireRole('worker', 'admin'), async (req, res, next) => {
  try {
    const request = await CollectionRequest.findById(req.params.id);
    if (!request) throw new HttpError(404, 'Request not found.');
    const status = req.body.status;
    const note = String(req.body.note || '').trim();
    if (!REQUEST_STATUSES.includes(status)) throw new HttpError(400, 'Choose a valid status.');
    if (note.length > 300) throw new HttpError(400, 'The note is too long.');

    if (req.user.role === 'worker') {
      if (!sameId(request.worker, req.user._id)) throw new HttpError(403, 'This request is not assigned to you.');
      if (NEXT_STATUS[request.status] !== status) {
        throw new HttpError(400, 'Update the collection one step at a time.');
      }
    } else if (status !== 'pending' && !request.worker) {
      throw new HttpError(400, 'Assign a worker before moving this request forward.');
    }

    request.status = status;
    request.timeline.push({
      status,
      note: note || STATUS_LABEL[status],
      at: new Date(),
      by: req.user._id,
      byName: req.user.name,
    });
    await request.save();
    res.json({ request: await request.populate(populate) });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/rating', requireRole('resident'), async (req, res, next) => {
  try {
    const request = await CollectionRequest.findById(req.params.id);
    if (!request || !sameId(request.resident, req.user._id)) throw new HttpError(404, 'Request not found.');
    if (request.status !== 'completed') throw new HttpError(400, 'You can rate the service after it is completed.');
    if (request.rating?.score) throw new HttpError(400, 'You already rated this collection.');
    const score = Number(req.body.score);
    const comment = String(req.body.comment || '').trim();
    if (!Number.isInteger(score) || score < 1 || score > 5) {
      throw new HttpError(400, 'Choose a rating from 1 to 5.');
    }
    if (comment.length > 300) throw new HttpError(400, 'Keep the comment under 300 characters.');
    request.rating = { score, comment, at: new Date() };
    await request.save();
    res.json({ request: await request.populate(populate) });
  } catch (err) {
    next(err);
  }
});

export default router;
