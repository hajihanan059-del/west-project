import { Router } from 'express';
import { CollectionRequest } from '../models/CollectionRequest.js';
import { Payment } from '../models/Payment.js';
import { User } from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { REQUEST_STATUSES, STATUS_LABEL } from '../constants.js';
import { HttpError } from '../utils/http.js';
import {
  nairobiDateKey,
  parseNairobiEnd,
  parseNairobiStart,
  startOfNairobiDay,
  startOfNairobiMonth,
} from '../utils/dates.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

function rangeFromQuery(query) {
  const start = query.from ? parseNairobiStart(query.from) : null;
  const end = query.to ? parseNairobiEnd(query.to) : null;
  if (query.from && !start) throw new HttpError(400, 'Use a start date in YYYY-MM-DD format.');
  if (query.to && !end) throw new HttpError(400, 'Use an end date in YYYY-MM-DD format.');
  return { start, end };
}

router.get('/overview', async (_req, res, next) => {
  try {
    const [residents, workers, requests, statusGroups, paymentGroups, ratingRows, recentRequests, recentPayments] =
      await Promise.all([
        User.countDocuments({ role: 'resident' }),
        User.countDocuments({ role: 'worker', active: true }),
        CollectionRequest.countDocuments(),
        CollectionRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
        CollectionRequest.aggregate([{ $group: { _id: '$paymentStatus', count: { $sum: 1 } } }]),
        CollectionRequest.aggregate([
          { $match: { 'rating.score': { $gte: 1 } } },
          { $group: { _id: null, avg: { $avg: '$rating.score' }, count: { $sum: 1 } } },
        ]),
        CollectionRequest.find()
          .populate('resident', 'name')
          .sort({ createdAt: -1 })
          .limit(6)
          .select('code wasteName area status paymentStatus fee createdAt resident'),
        Payment.find({ status: 'paid' })
          .populate('resident', 'name')
          .populate('request', 'code')
          .sort({ paidAt: -1 })
          .limit(6),
      ]);

    const byStatus = Object.fromEntries(REQUEST_STATUSES.map((status) => [status, 0]));
    statusGroups.forEach((row) => {
      byStatus[row._id] = row.count;
    });
    const payment = { unpaid: 0, pending: 0, paid: 0, failed: 0 };
    paymentGroups.forEach((row) => {
      payment[row._id] = row.count;
    });

    async function revenueSince(start) {
      const rows = await Payment.aggregate([
        { $match: { status: 'paid', paidAt: { $gte: start } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]);
      return rows[0]?.total || 0;
    }

    const todayStart = startOfNairobiDay();
    const monthStart = startOfNairobiMonth();
    const [today, month, allRows, seriesRows] = await Promise.all([
      revenueSince(todayStart),
      revenueSince(monthStart),
      Payment.aggregate([
        { $match: { status: 'paid' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Payment.aggregate([
        { $match: { status: 'paid', paidAt: { $gte: new Date(todayStart.getTime() - 6 * 86400000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$paidAt', timezone: 'Africa/Nairobi' } }, total: { $sum: '$amount' } } },
      ]),
    ]);

    const keys = [];
    for (let i = 6; i >= 0; i -= 1) {
      keys.push(nairobiDateKey(new Date(todayStart.getTime() - i * 86400000)));
    }
    const seriesMap = Object.fromEntries(seriesRows.map((row) => [row._id, row.total]));

    res.json({
      residents,
      workers,
      requests,
      byStatus,
      payment,
      averageRating: ratingRows[0]?.avg || 0,
      ratingCount: ratingRows[0]?.count || 0,
      revenue: { today, month, all: allRows[0]?.total || 0 },
      series: keys.map((date) => ({ date, total: seriesMap[date] || 0 })),
      recentRequests,
      recentPayments,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/payments', async (req, res, next) => {
  try {
    const { start, end } = rangeFromQuery(req.query);
    const match = { status: 'paid' };
    if (start || end) {
      match.paidAt = {};
      if (start) match.paidAt.$gte = start;
      if (end) match.paidAt.$lte = end;
    }
    const format = req.query.group === 'month' ? '%Y-%m' : '%Y-%m-%d';
    const [groups, methods] = await Promise.all([
      Payment.aggregate([
        { $match: match },
        {
          $group: {
            _id: { $dateToString: { format, date: '$paidAt', timezone: 'Africa/Nairobi' } },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Payment.aggregate([
        { $match: match },
        { $group: { _id: '$method', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
    ]);
    const total = groups.reduce((sum, row) => sum + row.total, 0);
    res.json({
      groups: groups.map((row) => ({ label: row._id, total: row.total, count: row.count })),
      methods: methods.map((row) => ({ method: row._id, total: row.total, count: row.count })),
      total,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/collections', async (req, res, next) => {
  try {
    const { start, end } = rangeFromQuery(req.query);
    const match = {};
    if (start || end) {
      match.createdAt = {};
      if (start) match.createdAt.$gte = start;
      if (end) match.createdAt.$lte = end;
    }
    const [byWaste, byArea, byStatus] = await Promise.all([
      CollectionRequest.aggregate([
        { $match: match },
        { $group: { _id: '$wasteName', count: { $sum: 1 }, fees: { $sum: '$fee' } } },
        { $sort: { count: -1 } },
      ]),
      CollectionRequest.aggregate([
        { $match: match },
        { $group: { _id: '$area', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      CollectionRequest.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);
    res.json({
      byWaste: byWaste.map((row) => ({ name: row._id, count: row.count, fees: row.fees })),
      byArea: byArea.map((row) => ({ area: row._id, count: row.count })),
      byStatus: byStatus.map((row) => ({ status: row._id, label: STATUS_LABEL[row._id] || row._id, count: row.count })),
    });
  } catch (err) {
    next(err);
  }
});

function csvEscape(value) {
  const text = value == null ? '' : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

router.get('/export', async (req, res, next) => {
  try {
    const { start, end } = rangeFromQuery(req.query);
    if (req.query.type === 'collections') {
      const filter = {};
      if (start || end) {
        filter.createdAt = {};
        if (start) filter.createdAt.$gte = start;
        if (end) filter.createdAt.$lte = end;
      }
      const rows = await CollectionRequest.find(filter)
        .populate('resident', 'name phone')
        .populate('worker', 'name')
        .sort({ createdAt: -1 });
      const header = ['Code', 'Date', 'Resident', 'Phone', 'Area', 'Landmark', 'Waste', 'Quantity', 'Fee', 'Status', 'Payment', 'Worker'];
      const lines = [header.join(',')];
      rows.forEach((row) => {
        lines.push(
          [
            row.code,
            row.createdAt.toISOString(),
            row.resident?.name,
            row.resident?.phone,
            row.area,
            row.landmark,
            row.wasteName,
            `${row.quantity} ${row.unit}`,
            row.fee,
            STATUS_LABEL[row.status] || row.status,
            row.paymentStatus,
            row.worker?.name || '',
          ]
            .map(csvEscape)
            .join(',')
        );
      });
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="safisha-collections.csv"');
      return res.send(lines.join('\n'));
    }

    const filter = { status: 'paid' };
    if (start || end) {
      filter.paidAt = {};
      if (start) filter.paidAt.$gte = start;
      if (end) filter.paidAt.$lte = end;
    }
    const rows = await Payment.find(filter)
      .populate('resident', 'name phone')
      .populate('request', 'code area wasteName')
      .sort({ paidAt: -1 });
    const header = ['Receipt', 'Paid at', 'Resident', 'Phone', 'Request', 'Area', 'Waste', 'Method', 'M-Pesa receipt', 'Amount'];
    const lines = [header.join(',')];
    rows.forEach((row) => {
      lines.push(
        [
          row.receiptNumber,
          row.paidAt ? row.paidAt.toISOString() : '',
          row.resident?.name,
          row.resident?.phone,
          row.request?.code,
          row.request?.area,
          row.request?.wasteName,
          row.method,
          row.mpesaReceipt,
          row.amount,
        ]
          .map(csvEscape)
          .join(',')
      );
    });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="safisha-payments.csv"');
    res.send(lines.join('\n'));
  } catch (err) {
    next(err);
  }
});

export default router;
