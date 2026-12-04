import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    customerName: { type: String, required: true, trim: true, maxlength: 80 },
    customerEmail: { type: String, required: true, trim: true },
    contactInfo: { type: String, default: '', trim: true, maxlength: 40 },
    guestLabel: { type: String, required: true, trim: true, maxlength: 40 },
    tableNumber: {
      type: String,
      required: true,
      enum: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'],
    },
    date: { type: String, required: true },
    time: { type: String, required: true },
    durationMinutes: { type: Number, default: 60 },
    guests: { type: Number, required: true, min: 1, max: 6 },
    zone: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Rejected', 'Cancelled'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

// Prevent duplicate exact-slot table bookings at the database index level
reservationSchema.index(
  { tableNumber: 1, date: 1, time: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['Pending', 'Confirmed'] } },
  }
);

export const Reservation = mongoose.model('Reservation', reservationSchema);
