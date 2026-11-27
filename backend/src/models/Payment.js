import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    request: { type: mongoose.Schema.Types.ObjectId, ref: 'CollectionRequest', required: true },
    resident: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    method: { type: String, enum: ['mpesa', 'cash'], required: true },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    phone: { type: String, default: '' },
    checkoutRequestId: { type: String, index: true },
    merchantRequestId: { type: String },
    mpesaReceipt: { type: String, default: '' },
    receiptNumber: { type: String },
    resultCode: Number,
    resultDesc: { type: String, default: '' },
    confirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    paidAt: Date,
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', paymentSchema);
