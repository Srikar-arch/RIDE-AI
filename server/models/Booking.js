import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  provider: { type: String, required: true },
  mode: { type: String, required: true },
  price: { type: Number, required: true },
  pickup: { type: String, required: true },
  destination: { type: String, required: true },
  pickupCoords: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  destCoords: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  riderCoords: {
    lat: { type: Number },
    lng: { type: Number }
  },
  status: { type: String, default: 'rider_coming' }, // rider_coming, rider_arrived, in_ride, completed
  otp: { type: String },
  driverName: { type: String },
  driverRating: { type: Number, default: 4.8 },
  vehicleName: { type: String },
  vehicleNo: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const Booking = mongoose.model('Booking', bookingSchema);
