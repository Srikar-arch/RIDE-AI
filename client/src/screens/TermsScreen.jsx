import { motion } from 'framer-motion';

const SECTIONS = [
  {
    title: '1. User Responsibility',
    icon: '👤',
    content: [
      'You are responsible for all bookings made through your account.',
      'Ensure your pickup and destination details are accurate before confirming.',
      'Report any issues with drivers immediately through in-app support.',
      'Do not share your OTP with anyone other than your verified driver.',
      'RYDE AI is a ride aggregation platform — actual rides are operated by Uber, Ola, and Rapido.',
    ],
  },
  {
    title: '2. Double Booking Policy',
    icon: '🔒',
    content: [
      'The Double Booking System books a Primary and a Backup ride simultaneously.',
      'RYDE AI will NEVER automatically cancel or activate any ride on your behalf.',
      'You receive a popup prompt for every action requiring confirmation.',
      'If you cancel the backup after the primary is confirmed, platform-level cancellation fees may apply.',
      'Keeping both rides active beyond 2 minutes may incur fees from the ride provider.',
    ],
  },
  {
    title: '3. Cancellation Policy',
    icon: '❌',
    content: [
      'Free cancellation within 2 minutes of booking for all providers.',
      'Uber: ₹50 cancellation fee after the free window.',
      'Ola: ₹50 cancellation fee; reduced if driver is delayed.',
      'Rapido: ₹30 cancellation fee for bike/auto after free window.',
      'RYDE AI does not charge any platform cancellation fee.',
      'Refunds for paid fares are processed by the respective provider within 5-7 business days.',
    ],
  },
  {
    title: '4. Data Usage & Privacy',
    icon: '🔐',
    content: [
      'We collect location data only during active ride sessions.',
      'Your phone number and email are used solely for authentication.',
      'Ride history is stored securely in Firebase Firestore with encryption.',
      'We do not sell your personal data to third parties.',
      'You may request deletion of your account data at any time.',
      'Location data is not retained after your session ends.',
    ],
  },
  {
    title: '5. Platform Disclaimer',
    icon: '⚖️',
    content: [
      'RYDE AI aggregates third-party ride services and is not responsible for driver behavior.',
      'Fares displayed are estimates and may vary at the time of actual billing.',
      'RYDE AI is not liable for delays caused by traffic, weather, or provider-side cancellations.',
      'For disputes regarding fares or driver conduct, contact the respective ride provider.',
    ],
  },
];

export default function TermsScreen({ onBack }) {
  const item = { hidden:{ opacity:0, y:16 }, visible:{ opacity:1, y:0 } };

  return (
    <div className="page">
      <div className="page-header">
        <div className="flex items-center gap-3" style={{ marginBottom:20 }}>
          <button className="btn btn-secondary btn-sm" onClick={onBack}>← Back</button>
          <div>
            <h2 style={{ fontSize:'1.2rem' }}>Terms & Conditions 📜</h2>
            <p style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>Last updated: April 2026</p>
          </div>
        </div>
      </div>

      <div className="page-content">
        {/* Intro */}
        <motion.div
          initial={{ opacity:0 }}
          animate={{ opacity:1 }}
          style={{
            padding:'16px 18px', borderRadius:'var(--radius-md)',
            background:'rgba(59,130,246,0.08)', border:'1px solid rgba(59,130,246,0.2)',
            fontSize:'0.82rem', color:'var(--text-secondary)', lineHeight:1.7,
          }}
        >
          Welcome to RYDE AI. By using our app, you agree to these Terms & Conditions.
          Please read them carefully. We've written them in plain language for everyone to understand.
        </motion.div>

        {/* Sections */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ hidden:{}, visible:{ transition:{ staggerChildren:0.08 } } }}
          className="flex flex-col gap-4"
        >
          {SECTIONS.map((section, si) => (
            <motion.div key={si} variants={item}>
              <div className="glass-card" style={{ padding:20 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
                  <span style={{ fontSize:'1.4rem' }}>{section.icon}</span>
                  <h3 style={{ fontSize:'0.95rem', fontWeight:700 }}>{section.title}</h3>
                </div>
                <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:8 }}>
                  {section.content.map((point, pi) => (
                    <li key={pi} style={{ display:'flex', gap:10, fontSize:'0.8rem', color:'var(--text-secondary)', lineHeight:1.6 }}>
                      <span style={{ color:'var(--neon-purple)', minWidth:16, marginTop:2 }}>•</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity:0 }}
          animate={{ opacity:1 }}
          transition={{ delay:0.5 }}
          style={{ textAlign:'center', padding:'16px', fontSize:'0.75rem', color:'var(--text-muted)' }}
        >
          © 2026 RYDE AI. All rights reserved.<br />
          Questions? Email us at support@rydeai.app
        </motion.div>

        <button className="btn btn-secondary w-full" onClick={onBack}>← Go Back</button>
      </div>
    </div>
  );
}
