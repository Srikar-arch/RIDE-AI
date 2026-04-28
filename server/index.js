import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import twilio from 'twilio';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import admin from 'firebase-admin';
import { buildRideResults, getAllProviders } from './mockProviders.js';
import { User } from './models/User.js';
import { Booking } from './models/Booking.js';
import { OTP } from './models/OTP.js';

// =============================================
// Firebase Initialization
// =============================================
try {
  admin.initializeApp({
    credential: admin.credential.cert(process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './firebase-key.json')
  });
  console.log('🔥 Firebase Admin Initialized');
} catch (e) {
  console.warn('⚠️ Firebase initialization failed. Check FIREBASE_SERVICE_ACCOUNT_PATH in .env');
}

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'ryde-super-secret-key';

// =============================================
// Database Connection
// =============================================
const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ryde';
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
      console.log('✅ Connected to MongoDB');
    } catch (err) {
      console.log('⚠️ Local MongoDB connection failed. Falling back to in-memory database...');
      const mongoServer = await MongoMemoryServer.create();
      await mongoose.connect(mongoServer.getUri());
      console.log('✅ Connected to In-Memory MongoDB');
    }
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
  }
};
connectDB();

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(express.json());

// =============================================
// Helpers
// =============================================
const sendSMS = async (to, body) => {
  console.log(`[LOG] Attempting to send SMS to: ${to}`);

  // 1. Try Twilio (Global Standard)
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    try {
      await client.messages.create({ body, from: process.env.TWILIO_PHONE_NUMBER, to });
      console.log('✅ SMS delivered via Twilio');
      return true;
    } catch (e) { console.error('Twilio Error:', e.message); }
  }

  // 2. Try Fast2SMS (Highly reliable in India)
  if (process.env.FAST2SMS_API_KEY) {
    try {
      const res = await fetch(`https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.FAST2SMS_API_KEY}&route=otp&variables_values=${body.match(/\d+/)[0]}&numbers=${to.replace(/\D/g, '').slice(-10)}`);
      const data = await res.json();
      if (data.return) {
        console.log('✅ SMS delivered via Fast2SMS');
        return true;
      }
    } catch (e) { console.error('Fast2SMS Error:', e.message); }
  }

  // 3. Fallback: Print to console for development
  console.log(`\n--- [DEVELOPMENT FALLBACK: SMS NOT SENT] ---\nTo: ${to}\nMessage: ${body}\n(Please configure TWILIO or FAST2SMS in .env for real phone delivery)\n------------------------------------------\n`);
  return false;
};

const sendEmail = async (to, subject, html) => {
  console.log(`\n--- [DEBUG: EMAIL SENT] ---\nTo: ${to}\nSubject: ${subject}\nBody: ${html.replace(/<[^>]*>?/gm, '')}\n---------------------------\n`);
  const transporter = process.env.SMTP_HOST && process.env.SMTP_USER
    ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    })
    : null;
  if (transporter) {
    try {
      await transporter.sendMail({ from: `"Ryde" <${process.env.SMTP_USER}>`, to, subject, html });
      return true;
    } catch (e) { console.error('SMTP Error:', e.message); }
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

    const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, user: { userId, name, [type]: identifier, token } });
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

    const token = jwt.sign({ userId: user.userId }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, user: { userId: user.userId, name: user.name, phone: user.phone, email: user.email, token } });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Send Login OTP
app.post('/send-login-otp', async (req, res) => {
  const { identifier, type } = req.body;
  const query = type === 'phone' ? { phone: identifier } : { email: identifier };
  const user = await User.findOne(query);

  if (!user) return res.status(404).json({ error: 'User not found. Please register first.' });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  await OTP.findOneAndUpdate({ identifier }, { code: otp, expires: new Date(Date.now() + 5 * 60 * 1000) }, { upsert: true });

  const message = `Your Ryde login OTP is: ${otp}`;
  if (type === 'phone') await sendSMS(identifier.startsWith('+') ? identifier : `+91${identifier}`, message);
  else await sendEmail(identifier, 'Login OTP', `<h3>Login to Ryde</h3><p>Your OTP Code is: <b>${otp}</b></p>`);

  res.json({ success: true, message: 'OTP sent successfully' });
});

// Verify Firebase Token (Advanced OTP/Auth)
app.post('/verify-firebase', async (req, res) => {
  const { idToken } = req.body;
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { uid, email, phone_number, name } = decodedToken;

    // Check for user by email, phone, or Firebase UID
    let user = await User.findOne({
      $or: [
        { firebaseUid: uid },
        email ? { email } : null,
        phone_number ? { phone: phone_number } : null
      ].filter(Boolean)
    });

    if (!user) {
      user = new User({
        userId: 'USR' + Math.random().toString(36).slice(2, 8).toUpperCase(),
        name: name || 'Ryde User',
        email: email || '',
        phone: phone_number || '',
        firebaseUid: uid
      });
      await user.save();
    }

    const token = jwt.sign({ userId: user.userId }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, user: { userId: user.userId, name: user.name, phone: user.phone, email: user.email, token } });
  } catch (error) {
    console.error('Firebase Auth Error:', error.message);
    res.status(401).json({ error: 'Invalid or expired authentication' });
  }
});

// Verify Login OTP (Internal fallback)
app.post('/verify-login-otp', async (req, res) => {
  const { identifier, type, otp } = req.body;

  const storedOtp = await OTP.findOne({ identifier, code: otp });
  if (!storedOtp || new Date() > storedOtp.expires) return res.status(400).json({ error: 'Invalid or expired OTP' });

  const query = type === 'phone' ? { phone: identifier } : { email: identifier };
  const user = await User.findOne(query);
  if (!user) return res.status(404).json({ error: 'User not found' });

  await OTP.deleteOne({ identifier });

  const token = jwt.sign({ userId: user.userId }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ success: true, user: { userId: user.userId, name: user.name, phone: user.phone, email: user.email, token } });
});

// Middleware to authenticate JWT (For future endpoints)
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// Forgot Password - Send OTP
app.post('/forgot-password', async (req, res) => {
  const { identifier, type } = req.body;
  const query = type === 'phone' ? { phone: identifier } : { email: identifier };
  const user = await User.findOne(query);

  if (!user) return res.status(404).json({ error: 'User not found' });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  await OTP.findOneAndUpdate({ identifier }, { code: otp, expires: new Date(Date.now() + 5 * 60 * 1000) }, { upsert: true });

  const message = `Your Ryde password reset code is: ${otp}`;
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

// Get User Bookings
app.get('/bookings', authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Create Booking
app.post('/bookings', authenticateToken, async (req, res) => {
  const { ride, pickup, destination, pickupCoords, destCoords } = req.body;
  try {
    const booking = new Booking({
      bookingId: 'BK' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      userId: req.user.userId,
      provider: ride.provider,
      mode: ride.mode,
      price: ride.fare, // Fixed from ride.price
      pickup: pickup, // Fixed from ride.pickup
      destination: destination, // Fixed from ride.destination
      pickupCoords,
      destCoords,
      status: 'rider_coming',
      otp: Math.floor(1000 + Math.random() * 9000).toString(),
      driverName: ['Manoj Tiwari', 'Rajesh Kumar', 'Amit Singh', 'Suresh Raina'][Math.floor(Math.random() * 4)],
      driverRating: (3.5 + Math.random() * 1.5).toFixed(1),
      vehicleName: ['Maruti Ertiga (White)', 'Hyundai i10 (Black)', 'Honda City (Silver)', 'Suzuki Swift (Red)'][Math.floor(Math.random() * 4)],
      vehicleNo: `AP ${Math.floor(10 + Math.random() * 89)} ${['YV', 'JS', 'KL', 'MH'][Math.floor(Math.random() * 4)]} ${Math.floor(1000 + Math.random() * 8999)}`,
      riderCoords: {
        lat: pickupCoords.lat + (Math.random() - 0.5) * 0.02,
        lng: pickupCoords.lng + (Math.random() - 0.5) * 0.02
      }
    });
    await booking.save();
    res.json({ success: true, booking });
  } catch (error) {
    console.error('Booking creation failed:', error);
    res.status(500).json({ error: 'Failed to create booking', details: error.message });
  }
});

// Update Ride Status
app.patch('/bookings/:id/status', authenticateToken, async (req, res) => {
  const { status } = req.body;
  try {
    const booking = await Booking.findOneAndUpdate(
      { bookingId: req.params.id },
      { status },
      { new: true }
    );
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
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

app.listen(PORT, () => console.log(`🚀 Ryde Server running on http://localhost:${PORT}`));
export default app;
