import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  primaryRideId: { type: String, required: true },
  backupRideId: { type: String },
  userId: { type: String, default: 'anonymous' },
  pickup: { type: String, required: true },
  destination: { type: String, required: true },
  status: { type: String, default: 'booked' },
  primaryStatus: { type: String, default: 'active' },
  backupStatus: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const Booking = mongoose.model('Booking', bookingSchema);
