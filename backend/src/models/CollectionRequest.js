import mongoose from 'mongoose';
import { REQUEST_STATUSES } from '../constants.js';

const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    byName: { type: String, default: '' },
  },
  { _id: false }
);

const requestSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    resident: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    wastePrice: { type: mongoose.Schema.Types.ObjectId, ref: 'WastePrice' },
    wasteName: { type: String, required: true },
    unit: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    quantity: { type: Number, required: true },
    fee: { type: Number, required: true },
    area: { type: String, required: true },
    landmark: { type: String, required: true },
    notes: { type: String, default: '' },
    contactPhone: { type: String, required: true },
    lat: { type: Number },
    lng: { type: Number },
    photo: { type: String, required: true },
    status: { type: String, enum: REQUEST_STATUSES, default: 'pending' },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'pending', 'paid', 'failed'],
      default: 'unpaid',
    },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timeline: [timelineSchema],
    rating: {
      score: { type: Number, min: 1, max: 5 },
      comment: { type: String, default: '' },
      at: Date,
    },
  },
  { timestamps: true }
);

export const CollectionRequest = mongoose.model('CollectionRequest', requestSchema);
