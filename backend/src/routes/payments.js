import { Router } from 'express';
import { Payment } from '../models/Payment.js';
import { CollectionRequest } from '../models/CollectionRequest.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../utils/http.js';
import { normalizePhone } from '../utils/phone.js';
import { mpesaConfigured, stkPush } from '../utils/mpesa.js';
import { parseNairobiEnd, parseNairobiStart } from '../utils/dates.js';

const router = Router();

function receiptNo() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RCP-${y}${m}${d}-${rand}`;
}

async function ownRequest(user, requestId) {
  const request = await CollectionRequest.findById(requestId);
  if (!request) throw new HttpError(404, 'Request not found.');
  const residentId = String(request.resident);
  if (user.role === 'resident' && residentId !== String(user._id)) {
    throw new HttpError(403, 'You can only pay for your own request.');
  }
  return request;
}

async function markPaid(payment, { mpesaReceipt = '', confirmedBy } = {}) {
  payment.status = 'paid';
  payment.paidAt = new Date();
  payment.receiptNumber = payment.receiptNumber || receiptNo();
  if (mpesaReceipt) payment.mpesaReceipt = mpesaReceipt;
  if (confirmedBy) payment.confirmedBy = confirmedBy;
  await payment.save();
  await CollectionRequest.findByIdAndUpdate(payment.request, {
    paymentStatus: 'paid',
    payment: payment._id,
  });
  return payment;
}

async function setRequestPayment(requestId, status, paymentId) {
  await CollectionRequest.findByIdAndUpdate(requestId, {
    paymentStatus: status,
    payment: paymentId,
  });
}

router.post('/mpesa/callback', async (req, res) => {
  res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  try {
    const stk = req.body?.Body?.stkCallback;
    if (!stk?.CheckoutRequestID) return;
    const payment = await Payment.findOne({ checkoutRequestId: stk.CheckoutRequestID });
    if (!payment || payment.status === 'paid') return;
    if (Number(stk.ResultCode) === 0) {
      const items = stk.CallbackMetadata?.Item || [];
      const receipt = items.find((item) => item.Name === 'MpesaReceiptNumber')?.Value || '';
      await markPaid(payment, { mpesaReceipt: String(receipt) });
    } else {
      payment.status = 'failed';
      payment.resultCode = stk.ResultCode;
      payment.resultDesc = stk.ResultDesc || 'M-Pesa payment failed.';
      await payment.save();
      await setRequestPayment(payment.request, 'failed', payment._id);
    }
  } catch (err) {
    console.error('M-Pesa callback error', err);
  }
});

router.use(requireAuth);

router.get('/config', (req, res) => {
  res.json({ mpesaConfigured: mpesaConfigured() });
});

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'resident') filter.resident = req.user._id;
    if (req.user.role === 'worker') {
      const ids = await CollectionRequest.find({ worker: req.user._id }).distinct('_id');
      filter.request = { $in: ids };
    }
    if (req.query.status) filter.status = req.query.status;
    if (req.query.method) filter.method = req.query.method;
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) {
        const start = parseNairobiStart(req.query.from);
        if (!start) throw new HttpError(400, 'Use a start date in YYYY-MM-DD format.');
        filter.createdAt.$gte = start;
      }
      if (req.query.to) {
        const end = parseNairobiEnd(req.query.to);
        if (!end) throw new HttpError(400, 'Use an end date in YYYY-MM-DD format.');
        filter.createdAt.$lte = end;
      }
    }
    const payments = await Payment.find(filter)
      .populate('resident', 'name phone')
      .populate('request', 'code wasteName area fee')
      .sort({ createdAt: -1 })
      .limit(400);
    res.json({ payments });
  } catch (err) {
    next(err);
  }
});

router.post('/mpesa', requireRole('resident'), async (req, res, next) => {
  try {
    const request = await ownRequest(req.user, req.body.requestId);
    if (request.paymentStatus === 'paid') throw new HttpError(400, 'This request is already paid.');
    const phone = normalizePhone(req.body.phone || req.user.phone);
    if (!phone) throw new HttpError(400, 'Enter the M-Pesa phone number.');
    const amount = Math.round(request.fee);
    const payment = await Payment.create({
      request: request._id,
      resident: req.user._id,
      amount,
      method: 'mpesa',
      status: 'pending',
      phone,
    });
    await setRequestPayment(request._id, 'pending', payment._id);

    if (!mpesaConfigured()) {
      return res.status(201).json({
        payment,
        demo: true,
        message: 'M-Pesa sandbox keys are not set. Confirm the simulated prompt to complete payment.',
      });
    }

    try {
      const result = await stkPush({ phone, amount, accountReference: request.code });
      payment.checkoutRequestId = result.CheckoutRequestID;
      payment.merchantRequestId = result.MerchantRequestID;
      payment.resultDesc = result.CustomerMessage || result.ResponseDescription || '';
      await payment.save();
      res.status(201).json({
        payment,
        demo: false,
        message: result.CustomerMessage || 'Check your phone for the M-Pesa prompt.',
      });
    } catch (err) {
      payment.status = 'failed';
      payment.resultDesc = err.message;
      await payment.save();
      await setRequestPayment(request._id, 'failed', payment._id);
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

router.post('/mpesa/:id/demo', requireRole('resident'), async (req, res, next) => {
  try {
    if (mpesaConfigured()) {
      throw new HttpError(400, 'Simulated M-Pesa is off because Daraja keys are configured.');
    }
    const pin = String(req.body.pin || '');
    if (!/^\d{4}$/.test(pin)) throw new HttpError(400, 'Enter the 4-digit PIN from the simulated prompt.');
    const payment = await Payment.findById(req.params.id);
    if (!payment || String(payment.resident) !== String(req.user._id)) {
      throw new HttpError(404, 'Payment not found.');
    }
    if (payment.method !== 'mpesa' || payment.status !== 'pending') {
      throw new HttpError(400, 'This payment can no longer be confirmed.');
    }
    const receipt = `DEMO${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    await markPaid(payment, { mpesaReceipt: receipt });
    res.json({
      payment,
      message: 'Payment confirmed. A digital receipt is ready.',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/cash', requireRole('resident'), async (req, res, next) => {
  try {
    const request = await ownRequest(req.user, req.body.requestId);
    if (request.paymentStatus === 'paid') throw new HttpError(400, 'This request is already paid.');
    const existing = await Payment.findOne({ request: request._id, method: 'cash', status: 'pending' });
    if (existing) return res.json({ payment: existing, message: 'Cash payment is already waiting for confirmation.' });
    const payment = await Payment.create({
      request: request._id,
      resident: req.user._id,
      amount: Math.round(request.fee),
      method: 'cash',
      status: 'pending',
      phone: request.contactPhone,
    });
    await setRequestPayment(request._id, 'pending', payment._id);
    res.status(201).json({
      payment,
      message: 'Cash selected. Pay the collector on arrival. The receipt appears after they confirm it.',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/cash/confirm', requireRole('worker', 'admin'), async (req, res, next) => {
  try {
    const request = await CollectionRequest.findById(req.body.requestId);
    if (!request) throw new HttpError(404, 'Request not found.');
    if (req.user.role === 'worker' && String(request.worker) !== String(req.user._id)) {
      throw new HttpError(403, 'This request is not assigned to you.');
    }
    if (request.paymentStatus === 'paid') throw new HttpError(400, 'This request is already paid.');
    let payment = await Payment.findOne({ request: request._id, method: 'cash', status: 'pending' });
    if (!payment) {
      const waitingMpesa = await Payment.findOne({ request: request._id, method: 'mpesa', status: 'pending' });
      if (waitingMpesa) {
        throw new HttpError(400, 'An M-Pesa payment is still pending for this request.');
      }
      payment = await Payment.create({
        request: request._id,
        resident: request.resident,
        amount: Math.round(request.fee),
        method: 'cash',
        status: 'pending',
        phone: request.contactPhone,
      });
    }
    await markPaid(payment, { confirmedBy: req.user._id });
    res.json({ payment, message: 'Cash payment recorded and the receipt is ready.' });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('resident', 'name phone email area')
      .populate('confirmedBy', 'name role')
      .populate({
        path: 'request',
        select: 'code wasteName unit quantity unitPrice fee area landmark status worker resident',
      });
    if (!payment) throw new HttpError(404, 'Payment not found.');
    const residentId = String(payment.resident?._id || payment.resident);
    const workerId = payment.request?.worker ? String(payment.request.worker) : '';
    const allowed =
      req.user.role === 'admin' ||
      residentId === String(req.user._id) ||
      (req.user.role === 'worker' && workerId === String(req.user._id));
    if (!allowed) throw new HttpError(404, 'Payment not found.');
    res.json({ payment });
  } catch (err) {
    next(err);
  }
});

export default router;
