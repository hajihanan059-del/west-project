import mongoose from 'mongoose';

const wastePriceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    unit: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const WastePrice = mongoose.model('WastePrice', wastePriceSchema);
