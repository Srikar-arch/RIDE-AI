import { motion } from 'framer-motion';

const STEPS = [
  {
    num: 1,
    icon: '📍',
    title: 'Enter Your Location',
    desc: 'Tap the GPS icon to auto-detect your pickup location, or type it manually. Then enter your destination.',
    tip: 'Tip: GPS works best outdoors with good signal',
  },
  {
    num: 2,
    icon: '🚗',
    title: 'Choose Your Ride Type',
    desc: 'Select Car for comfort, Auto for economy, or Bike for speed. Then pick Cheapest or Fastest priority.',
    tip: 'Tip: Bikes are 40% cheaper for short distances',
  },
  {
    num: 3,
    icon: '🤖',
    title: 'Compare All Rides',
    desc: 'Tap "Compare Rides" and RYDE AI instantly fetches prices from Uber, Ola, and Rapido. Ranked by your priority.',
    tip: 'Tip: Compare before surge prices increase!',
  },
  {
    num: 4,
    icon: '🔒',
    title: 'Book Primary + Backup',
    desc: 'Tap "Book Both Rides". Your #1 pick becomes the Primary. The 2nd option is held as a Backup—just in case.',
    tip: 'Tip: Backup is free until you confirm it',
  },
  {
    num: 5,
    icon: '🗺️',
    title: 'Track Live',
    desc: 'See your driver on the map in real-time. View their name, vehicle number, and a 4-digit OTP for verification.',
    tip: 'Tip: Always check the OTP before getting in',
  },
  {
    num: 6,
    icon: '✅',
    title: 'Manage Your Backup',
    desc: 'If your primary ride is confirmed, tap "Cancel Backup". If it cancels, choose to activate backup or search fresh.',
    tip: 'You decide every action. Nothing is automatic.',
  },
];

export default function HowToUse({ onBack }) {
  const container = { hidden:{}, visible:{ transition:{ staggerChildren:0.08 } } };
  const item = { hidden:{ opacity:0, y:20 }, visible:{ opacity:1, y:0 } };

  return (
    <div className="page">
      <div className="page-header">
        <div className="flex items-center gap-3" style={{ marginBottom:20 }}>
          <button className="btn btn-secondary btn-sm" onClick={onBack}>← Back</button>
          <div>
            <h2 style={{ fontSize:'1.2rem' }}>How to Use 📘</h2>
            <p style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>Simple steps for every rider</p>
          </div>
        </div>
      </div>

      <div className="page-content">
        {/* Hero */}
        <motion.div
          initial={{ opacity:0, y:16 }}
          animate={{ opacity:1, y:0 }}
          style={{
            padding:'20px', borderRadius:'var(--radius-lg)',
            background:'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(59,130,246,0.1))',
            border:'1px solid rgba(139,92,246,0.2)', textAlign:'center',
          }}
        >
          <div style={{ fontSize:'2.5rem', marginBottom:8 }}>🚀</div>
          <h3 style={{ marginBottom:6 }}>RYDE AI in 6 Steps</h3>
          <p style={{ fontSize:'0.8rem', color:'var(--text-secondary)' }}>
            Designed to be simple for everyone, including seniors.
          </p>
        </motion.div>

        {/* Steps */}
        <motion.div variants={container} initial="hidden" animate="visible" className="flex flex-col gap-3">
          {STEPS.map(step => (
            <motion.div key={step.num} variants={item}>
              <div className="step-card">
                <div className="step-number">{step.num}</div>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                    <span style={{ fontSize:'1.3rem' }}>{step.icon}</span>
                    <div style={{ fontWeight:700, fontSize:'0.95rem' }}>{step.title}</div>
                  </div>
                  <p style={{ fontSize:'0.82rem', marginBottom:8, color:'var(--text-secondary)' }}>
                    {step.desc}
                  </p>
                  <div style={{
                    fontSize:'0.72rem', padding:'6px 12px', borderRadius:'var(--radius-sm)',
                    background:'rgba(139,92,246,0.08)', border:'1px solid rgba(139,92,246,0.15)',
                    color:'var(--neon-purple)', fontWeight:500,
                  }}>
                    💡 {step.tip}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Double Booking Explainer */}
        <motion.div
          initial={{ opacity:0 }}
          animate={{ opacity:1 }}
          transition={{ delay:0.5 }}
          style={{
            padding:20, borderRadius:'var(--radius-lg)',
            background:'rgba(236,72,153,0.08)', border:'1px solid rgba(236,72,153,0.2)',
          }}
        >
          <div style={{ fontWeight:700, fontSize:'0.9rem', marginBottom:8, color:'var(--neon-pink)' }}>
            🔥 Why Double Booking?
          </div>
          <p style={{ fontSize:'0.8rem', color:'var(--text-secondary)', lineHeight:1.7 }}>
            Drivers sometimes cancel last-minute. With RYDE AI's Double Booking System, you always have a backup
            ready. <strong>You</strong> decide when to cancel or activate it. No algorithm decides for you.
          </p>
        </motion.div>

        <button className="btn btn-primary w-full btn-lg" onClick={onBack}>
          Got it! Let's Ride 🚀
        </button>
      </div>
    </div>
  );
}
