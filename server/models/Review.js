import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    alias: { type: String, required: true, trim: true, maxlength: 40 },
    roleLabel: { type: String, default: 'Cafe Guest', trim: true, maxlength: 40 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    quote: { type: String, required: true, trim: true, maxlength: 400 },
  },
  { timestamps: true }
);

export const Review = mongoose.model('Review', reviewSchema);
