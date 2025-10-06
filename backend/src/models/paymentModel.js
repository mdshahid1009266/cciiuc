import mongoose from 'mongoose';
import Member from './memberModels.js';

/**
 * Payment Schema
 * Tracks membership fees with admin approval
 */
const PaymentSchema = new mongoose.Schema(
  {
    paymentMobileNumber: { type: String, trim: true }, // Not required for "In-Hand"
    attachment: { type: String, trim: true },
    paymentType: {
      type: String,
      enum: ['bKash', 'Rocket', 'Nagad', 'Bank', 'In-Hand'], // Added "In-Hand"
      required: true,
    },
    paymentDate: { type: Date, required: true },
    paymentAmount: {
      type: Number,
      required: true,
      min: [1000, 'Minimum fee is 1000 TK'],
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Completed', 'Rejected'],
      required: true,
      default: 'Pending',
    },
    paymentTrxId: {
      type: String,
      unique: true,
      trim: true,
      required: function () {
        return this.paymentType !== 'In-Hand'; // Transaction ID required for digital payments
      },
    },
  },
  { timestamps: true },
);

/**
 * Post-save hook: Handle member activation or deletion based on paymentStatus
 */
PaymentSchema.post('save', async function (doc) {
  if (doc.paymentStatus === 'Completed') {
    await Member.findByIdAndUpdate(doc.member, { status: 'Active' }); // Activate member
  } else if (doc.paymentStatus === 'Rejected') {
    await Member.findByIdAndDelete(doc.member); // Delete member if payment is rejected
  }
});

export const Payment = mongoose.model('Payment', PaymentSchema);
