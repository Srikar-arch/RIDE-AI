import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  identifier: { type: String, required: true, unique: true },
  code: { type: String, required: true },
  expires: { type: Date, required: true },
});

export const OTP = mongoose.model('OTP', otpSchema);
