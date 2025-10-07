const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: { type: String, enum: ['free', 'pro', 'team'], default: 'free' },
  paymentStatus: { type: String, enum: ['active', 'cancelled', 'trial'], default: 'trial' },
  subscriptionId: String, // from Stripe/Razorpay
  currentPeriodEnd: Date // when the current billing period ends
}, { timestamps: true });

module.exports = mongoose.model('Billing', billingSchema);