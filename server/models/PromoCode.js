import mongoose from 'mongoose';

const promoCodeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    title: { type: String, required: true },
    badge: { type: String, required: true },
    description: { type: String, required: true },
    discountType: { type: String, enum: ['percent', 'free_item'], required: true },
    discountValue: { type: Number, default: 0 },
    freeItemName: { type: String, default: '' },
    minSubtotal: { type: Number, default: 0 },
    expiresLabel: { type: String, required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const PromoCode = mongoose.model('PromoCode', promoCodeSchema);
