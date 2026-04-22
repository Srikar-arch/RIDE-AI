# RYDE AI 🚀

**RYDE AI** is a premium, AI-powered ride-hailing aggregator designed to simplify travel by comparing prices and ETAs across multiple providers (Uber, Ola, Rapido) in real-time. Built with a sleek glassmorphism design and robust backend security.

![RYDE AI Logo](https://img.shields.io/badge/RYDE-AI-blueviolet?style=for-the-badge&logo=appveyor)

## ✨ Key Features

- 📱 **Smart Authentication:** Full Register/Login flow with secure password hashing (Bcrypt).
- 🔐 **Real OTP Delivery:** Integrated with **Twilio** (SMS) and **Nodemailer/Gmail** (Email) for production-ready verification.
- 🛡️ **Double-Booking Protection:** Exclusive "Backup Ride" feature that promotes a secondary ride if your primary driver cancels.
- 🛠️ **Secure Admin Command Center:** A private dashboard for monitoring live bookings, user growth, and system health.
- 🌍 **Multi-Language Support:** Fully translated into **English, Hindi, Telugu, Tamil, and Kannada**.
- 🌓 **Aesthetic UI:** Modern dark/light mode with smooth Framer Motion animations and glassmorphism cards.
- 💾 **Persistent Storage:** All data (Users, Bookings, OTPs) is securely stored in **MongoDB**.

## 🛠️ Tech Stack

- **Frontend:** React.js, Vite, Framer Motion, Vanilla CSS.
- **Backend:** Node.js, Express, Mongoose.
- **Database:** MongoDB.
- **Integrations:** Twilio (SMS), Nodemailer (Email), Google Maps API.

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v16 or higher)
- MongoDB (Running locally or via Atlas)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/Srikar-arch/RIDE-AI.git
cd RIDE-AI

# Install Client Dependencies
cd client && npm install

# Install Server Dependencies
cd ../server && npm install
```

### 3. Environment Setup
Create a `.env` file in the `server` directory and add your credentials:
```env
PORT=5001
MONGODB_URI=your_mongodb_uri
ADMIN_PASSWORD=your_admin_password

# Twilio Keys
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=your_twilio_number

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Maps
GOOGLE_MAPS_API_KEY=your_google_key
```

### 4. Run the App
From the root directory:
```bash
npm start
```
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5001`
- Admin Portal: `http://localhost:5173/?admin=true`

## 🛡️ License
Distributed under the MIT License. See `LICENSE` for more information.

---
Built with ❤️ for every rider.
