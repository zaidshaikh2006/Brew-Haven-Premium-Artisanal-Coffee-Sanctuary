import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    referenceCode: { type: String, required: true, unique: true },
    alias: { type: String, default: 'Anonymous Guest', trim: true, maxlength: 40 },
    subject: {
      type: String,
      enum: ['Feedback', 'Catering', 'Roastery Question', 'Accessibility'],
      default: 'Feedback',
    },
    message: { type: String, required: true, trim: true, maxlength: 600 },
  },
  { timestamps: true }
);

export const Inquiry = mongoose.model('Inquiry', inquirySchema);
