import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true },
    name: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 20 },
    image: { type: String, default: '' },
    isCustomBrew: { type: Boolean, default: false },
    customSpec: {
      size: String,
      bean: String,
      milk: String,
      sweetener: String,
      strength: Number,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderCode: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    customerName: { type: String, required: true, trim: true, maxlength: 80 },
    customerUsername: { type: String, required: true, trim: true },
    customerEmail: { type: String, default: '' },
    pickupAlias: { type: String, required: true, trim: true, maxlength: 40 },
    prepTime: {
      type: String,
      required: true,
      enum: ['10 Minutes', '20 Minutes', '30 Minutes'],
      default: '10 Minutes',
    },
    notes: { type: String, default: '', maxlength: 200 },
    items: { type: [orderItemSchema], required: true },
    promoCode: { type: String, default: '' },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    bonusItem: { type: String, default: '' },
    paymentMethod: { type: String, default: 'Pay at Counter' },
    status: {
      type: String,
      enum: ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
