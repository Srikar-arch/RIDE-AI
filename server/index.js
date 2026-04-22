import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import twilio from 'twilio';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { buildRideResults, getAllProviders } from './mockProviders.js';
import { User } from './models/User.js';
import { Booking } from './models/Booking.js';
import { OTP } from './models/OTP.js';

const app = express();
const PORT = process.env.PORT || 5001;

// =============================================
// Database Connection
// =============================================
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ryde-ai';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(express.json());

// =============================================
// Helpers
// =============================================
const sendSMS = async (to, body) => {
  const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
    ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    : null;
  
  if (twilioClient && process.env.TWILIO_PHONE_NUMBER) {
    await twilioClient.messages.create({ body, from: process.env.TWILIO_PHONE_NUMBER, to });
    return true;
  }
  // Textbelt fallback
  try {
    const res = await fetch('https://textbelt.com/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: to, message: body, key: 'textbelt' })
    });
    const data = await res.json();
    return data.success;
  } catch { return false; }
};

const sendEmail = async (to, subject, html) => {
  const transporter = process.env.SMTP_HOST && process.env.SMTP_USER
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      })
    : null;
  if (transporter) {
    await transporter.sendMail({ from: `"RYDE AI" <${process.env.SMTP_USER}>`, to, subject, html });
    return true;
  }
  return false;
};

// =============================================
// AUTH ENDPOINTS
// =============================================

// Check if user exists
app.post('/check-user', async (req, res) => {
  const { identifier, type } = req.body;
  const query = type === 'phone' ? { phone: identifier } : { email: identifier };
  const user = await User.findOne(query);
  res.json({ exists: !!user });
});

// Register
app.post('/register', async (req, res) => {
  const { name, identifier, type, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = 'USR' + Math.random().toString(36).slice(2, 8).toUpperCase();
    
    const newUser = new User({
      userId,
      name,
      password: hashedPassword,
      [type]: identifier
    });
    
    await newUser.save();
    res.json({ success: true, user: { userId, name, [type]: identifier } });
  } catch (error) {
    res.status(400).json({ error: 'Registration failed. User might already exist.' });
  }
});

// Login
app.post('/login', async (req, res) => {
  const { identifier, type, password } = req.body;
  const query = type === 'phone' ? { phone: identifier } : { email: identifier };
  
  try {
    const user = await User.findOne(query);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Incorrect password' });
    
    res.json({ success: true, user: { userId: user.userId, name: user.name, phone: user.phone, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Forgot Password - Send OTP
app.post('/forgot-password', async (req, res) => {
  const { identifier, type } = req.body;
  const query = type === 'phone' ? { phone: identifier } : { email: identifier };
  const user = await User.findOne(query);
  
  if (!user) return res.status(404).json({ error: 'User not found' });
  
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  await OTP.findOneAndUpdate({ identifier }, { code: otp, expires: new Date(Date.now() + 5*60*1000) }, { upsert: true });
  
  const message = `Your RYDE AI password reset code is: ${otp}`;
  if (type === 'phone') await sendSMS(identifier.startsWith('+') ? identifier : `+91${identifier}`, message);
  else await sendEmail(identifier, 'Password Reset OTP', `<h3>Reset Your Password</h3><p>Code: <b>${otp}</b></p>`);
  
  res.json({ success: true, message: 'OTP sent' });
});

// Reset Password
app.post('/reset-password', async (req, res) => {
  const { identifier, type, otp, newPassword } = req.body;
  
  const storedOtp = await OTP.findOne({ identifier, code: otp });
  if (!storedOtp || new Date() > storedOtp.expires) return res.status(400).json({ error: 'Invalid or expired OTP' });
  
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  const query = type === 'phone' ? { phone: identifier } : { email: identifier };
  await User.findOneAndUpdate(query, { password: hashedPassword });
  await OTP.deleteOne({ identifier });
  
  res.json({ success: true, message: 'Password updated successfully' });
});

// =============================================
// APP ENDPOINTS (Ride Booking, etc)
// =============================================
app.post('/compare-rides', (req, res) => {
  const { pickup, destination, mode = 'car', priority = 'cheapest', distance } = req.body;
  const dist = parseFloat(distance) || (3 + Math.random() * 12);
  const results = getAllProviders().map(p => buildRideResults(p, mode, dist)).filter(Boolean);
  results.sort((a, b) => priority === 'cheapest' ? a.fare - b.fare : a.eta - b.eta);
  res.json({ success: true, rides: results, distance: dist });
});

app.post('/book-ride', async (req, res) => {
  const { primaryRideId, backupRideId, userId, pickup, destination } = req.body;
  const booking = new Booking({
    bookingId: 'BK' + Math.random().toString(36).slice(2, 8).toUpperCase(),
    primaryRideId, backupRideId, userId, pickup, destination
  });
  await booking.save();
  res.json({ success: true, booking });
});

app.post('/cancel-ride', async (req, res) => {
  const { bookingId, type } = req.body;
  const booking = await Booking.findOne({ bookingId });
  if (booking) {
    if (type === 'primary') booking.primaryStatus = 'cancelled';
    else booking.backupStatus = 'cancelled';
    await booking.save();
  }
  res.json({ success: true });
});

app.get('/booking/:id', async (req, res) => {
  const booking = await Booking.findOne({ bookingId: req.params.id });
  res.json({ success: !!booking, booking });
});

// =============================================
// ADMIN ENDPOINTS
// =============================================
app.post('/admin/login', (req, res) => {
  if (req.body.password === process.env.ADMIN_PASSWORD) res.json({ success: true });
  else res.status(401).json({ error: 'Incorrect password' });
});

app.get('/admin/data', async (req, res) => {
  if (req.headers['admin-auth'] !== process.env.ADMIN_PASSWORD) return res.status(401).json({ error: 'Unauthorized' });
  const [bookings, users] = await Promise.all([Booking.find().sort({ createdAt: -1 }), User.find().sort({ createdAt: -1 })]);
  res.json({ success: true, bookings, users, stats: { totalBookings: bookings.length, totalUsers: users.length } });
});

app.listen(PORT, () => console.log(`🚀 RYDE AI Server running on http://localhost:${PORT}`));
export default app;
