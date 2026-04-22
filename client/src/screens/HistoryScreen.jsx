import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatETA } from '../utils/helpers';

// Mock history data
const MOCK_HISTORY = [
  { id:'BK3X7K', date:'Today, 2:30 PM', from:'Koramangala', to:'Airport', provider:'Uber', fare:520, mode:'car', status:'completed' },
  { id:'BK2M9P', date:'Yesterday, 9:15 AM', from:'Home', to:'Tech Park', provider:'Rapido', fare:89, mode:'bike', status:'completed' },
  { id:'BK1A4Q', date:'Apr 19, 6:00 PM', from:'MG Road', to:'Whitefield', provider:'Ola', fare:340, mode:'auto', status:'cancelled' },
];

const STATUS_COLORS = {
  completed: { bg:'rgba(16,185,129,0.1)', color:'var(--neon-green)', label:'✅ Completed' },
  cancelled:  { bg:'rgba(239,68,68,0.1)',  color:'#f87171',           label:'❌ Cancelled' },
};

export default function HistoryScreen() {
  const { user } = useApp();
  const container = { hidden:{}, visible:{ transition:{ staggerChildren:0.07 } } };
  const item = { hidden:{ opacity:0, x:-20 }, visible:{ opacity:1, x:0 } };

  return (
    <div className="page">
      <div className="page-header">
        <h2 style={{ marginBottom:4 }}>Ride History 📋</h2>
        <p style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>Your recent trips</p>
      </div>

      <div className="page-content">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-value gradient-text">12</div>
            <div className="stat-label">Total Rides</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color:'var(--neon-green)' }}>₹2,140</div>
            <div className="stat-label">Total Spent</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color:'var(--neon-blue)' }}>47 km</div>
            <div className="stat-label">Distance</div>
          </div>
        </div>

        {/* History List */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-3"
        >
          {MOCK_HISTORY.map(ride => {
            const statusStyle = STATUS_COLORS[ride.status];
            return (
              <motion.div key={ride.id} variants={item}>
                <div className="glass-card" style={{ padding:18, cursor:'pointer' }}>
                  <div className="flex items-center justify-between" style={{ marginBottom:12 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ fontSize:'1.6rem' }}>
                        {ride.mode === 'car' ? '🚗' : ride.mode === 'auto' ? '🛺' : '🏍️'}
                      </div>
                      <div>
                        <div style={{ fontWeight:700, fontSize:'0.9rem' }}>{ride.provider}</div>
                        <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{ride.date}</div>
                      </div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontWeight:800, fontSize:'1.05rem', color:'var(--text-primary)' }}>
                        ₹{ride.fare}
                      </div>
                      <span style={{
                        fontSize:'0.65rem', fontWeight:700, padding:'2px 8px', borderRadius:'var(--radius-full)',
                        background:statusStyle.bg, color:statusStyle.color,
                      }}>
                        {statusStyle.label}
                      </span>
                    </div>
                  </div>

                  <div style={{ display:'flex', alignItems:'center', gap:8, fontSize:'0.78rem', color:'var(--text-secondary)' }}>
                    <span style={{ color:'var(--neon-green)' }}>📍</span> {ride.from}
                    <span style={{ color:'var(--text-muted)' }}>→</span>
                    <span style={{ color:'var(--neon-purple)' }}>🏁</span> {ride.to}
                  </div>

                  <div style={{ marginTop:10, fontSize:'0.72rem', color:'var(--text-muted)' }}>
                    Booking #{ride.id}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
