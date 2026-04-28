import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { bookRide } from '../services/api';
import { formatCurrency, formatETA, generateId } from '../utils/helpers';

const PROVIDER_COLORS = {
  uber:   { bg: 'rgba(28,28,28,0.5)',   accent: '#fff',     name: '⚫ Uber'   },
  ola:    { bg: 'rgba(41,128,185,0.15)', accent: '#2ecc71', name: '🟢 Ola'    },
  rapido: { bg: 'rgba(249,168,37,0.12)', accent: '#f9a825', name: '🟡 Rapido' },
};

export default function ResultsScreen({ onNavigate }) {
  const {
    compareResults, priority, pickup, destination,
    pickupCoords, destCoords,
    setPrimaryRide, setBackupRide, setBookingStatus,
    user, showAlert,
  } = useApp();

  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  if (!compareResults.length) {
    return (
      <div className="page" style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16 }}>
        <div style={{ fontSize:'3rem' }}>🔍</div>
        <p>No rides found. Please go back and search again.</p>
        <button className="btn btn-primary" onClick={() => onNavigate('home')}>← Back to Home</button>
      </div>
    );
  }

  const top2 = compareResults.slice(0, 2);
  const primary = top2[0];
  const backup  = top2[1];

  const handleBookBoth = async () => {
    setBooking(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.token}`
        },
        body: JSON.stringify({ 
          ride: primary, 
          pickup,
          destination,
          pickupCoords, 
          destCoords 
        })
      });
      const data = await res.json();
      
      if (data.success) {
        setPrimaryRide(data.booking);
        setBookingStatus('tracking');
        showAlert({ type: 'success', message: '🎉 Ryde Booked! Rider is on the way.', autoDismiss: 4000 });
        onNavigate('track');
      } else {
        throw new Error(data.error || 'Booking failed');
      }
    } catch (err) {
      showAlert({ type: 'error', message: err.message, autoDismiss: 3000 });
    }
    setBooking(false);
    setShowConfirm(false);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div className="flex items-center gap-3" style={{ marginBottom: 20 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('home')}>← Back</button>
          <div>
            <h2 style={{ fontSize:'1.2rem' }}>Compare Rides 🤖</h2>
            <p style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{pickup} → {destination}</p>
          </div>
        </div>
      </div>

      <div className="page-content">
        {/* AI Recommendation Banner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            padding:'14px 18px',
            borderRadius:'var(--radius-md)',
            background:'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(59,130,246,0.1))',
            border:'1px solid rgba(139,92,246,0.25)',
            display:'flex', alignItems:'center', gap:12,
          }}
        >
          <span style={{ fontSize:'1.5rem' }}>🤖</span>
          <div>
            <div style={{ fontWeight:700, fontSize:'0.85rem' }}>AI Recommendation</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>
              {priority === 'cheapest'
                ? `${primary.providerName} is cheapest at ${formatCurrency(primary.fare)}`
                : `${primary.providerName} arrives fastest in ${formatETA(primary.eta)}`
              }
            </div>
          </div>
        </motion.div>

        {/* All Ride Results */}
        {compareResults.map((ride, index) => {
          const colors = PROVIDER_COLORS[ride.provider] || PROVIDER_COLORS.uber;
          const isTop = index === 0;
          const isSecond = index === 1;

          return (
            <motion.div
              key={ride.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
            >
              <div
                className="ride-card"
                style={{
                  background: selected?.id === ride.id ? 'rgba(139,92,246,0.1)' : colors.bg,
                  borderColor: selected?.id === ride.id ? 'var(--neon-purple)' : 'var(--border)',
                  cursor: 'pointer',
                }}
                onClick={() => setSelected(ride)}
              >
                {/* Top badges */}
                <div className="flex items-center justify-between" style={{ marginBottom:14 }}>
                  <div className="flex items-center gap-8" style={{ gap:8 }}>
                    <span style={{ fontSize:'1.4rem' }}>{ride.logo}</span>
                    <div>
                      <div style={{ fontWeight:700, fontSize:'0.95rem' }}>{ride.providerName}</div>
                      <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{ride.mode === 'car' ? '🚗' : ride.mode === 'auto' ? '🛺' : '🏍️'} {ride.mode.charAt(0).toUpperCase()+ride.mode.slice(1)} · ⭐ {ride.rating}</div>
                    </div>
                  </div>
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap', justifyContent:'flex-end' }}>
                    {isTop && <span className={`ride-badge ${priority === 'cheapest' ? 'cheapest' : 'fastest'}`}>{priority === 'cheapest' ? '💰 Best Price' : '⚡ Fastest'}</span>}
                    {isSecond && <span className="ride-badge backup">🔒 Backup</span>}
                    {ride.surge > 1.15 && <span className="ride-badge" style={{ background:'rgba(239,68,68,0.1)', color:'#f87171', border:'1px solid rgba(239,68,68,0.2)' }}>🔥 Surge {ride.surge.toFixed(1)}x</span>}
                  </div>
                </div>

                {/* Stats */}
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginBottom:14 }}>
                  <StatChip icon="💰" value={formatCurrency(ride.fare)} label="Fare" highlight={ride.provider === primary.provider} />
                  <StatChip icon="⏱️" value={formatETA(ride.eta)} label="ETA" />
                  <StatChip icon="📏" value={`${ride.distance.toFixed(1)} km`} label="Dist" />
                </div>

                {/* Availability */}
                <div className="flex items-center justify-between">
                  <span style={{
                    fontSize:'0.72rem', fontWeight:600, padding:'3px 10px', borderRadius:'var(--radius-full)',
                    background: ride.availability === 'limited' ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)',
                    color: ride.availability === 'limited' ? '#fbbf24' : 'var(--neon-green)',
                  }}>
                    {ride.availability === 'limited' ? '⚠️ Limited' : '✅ Available'}
                  </span>
                  <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>
                    Driver: {ride.driverName}
                  </span>
                </div>

                {/* Selection indicator */}
                {selected?.id === ride.id && (
                  <div style={{
                    marginTop:12, padding:'8px 12px', borderRadius:'var(--radius-sm)',
                    background:'rgba(139,92,246,0.1)', border:'1px solid rgba(139,92,246,0.2)',
                    fontSize:'0.78rem', color:'var(--neon-purple)', fontWeight:600, textAlign:'center'
                  }}>
                    ✓ Selected as Primary
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}

        {/* Double Booking Info */}
        {backup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{
              padding:'16px 18px', borderRadius:'var(--radius-md)',
              background:'rgba(236,72,153,0.08)', border:'1px solid rgba(236,72,153,0.2)',
            }}
          >
            <div style={{ fontWeight:700, fontSize:'0.85rem', marginBottom:6, color:'var(--neon-pink)' }}>
              🔥 Double Booking System
            </div>
            <div style={{ fontSize:'0.78rem', color:'var(--text-secondary)', lineHeight:1.6 }}>
              <strong>{primary.providerName}</strong> will be your <strong>Primary</strong> ride.<br />
              <strong>{backup.providerName}</strong> will be your <strong>Backup</strong> ride.<br />
              You control everything — no auto-cancellation.
            </div>
          </motion.div>
        )}

        {/* Book Button */}
        <motion.button
          className="btn btn-primary w-full btn-lg"
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowConfirm(true)}
          disabled={booking}
          style={{ fontWeight:800, fontSize:'1.05rem' }}
        >
          {booking ? '⏳ Booking...' : `🚀 Book Both Rides`}
        </motion.button>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            className="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowConfirm(false)}
          >
            <motion.div
              className="modal"
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="modal-handle" />
              <div style={{ textAlign:'center', marginBottom:20 }}>
                <div style={{ fontSize:'2.5rem', marginBottom:8 }}>🔒</div>
                <h3 style={{ marginBottom:8 }}>Confirm Double Booking</h3>
                <p style={{ fontSize:'0.85rem' }}>You're about to book <strong>2 rides simultaneously</strong> for backup protection.</p>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:20 }}>
                <div style={{ padding:'14px', borderRadius:'var(--radius-md)', background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.2)', textAlign:'center' }}>
                  <div style={{ fontSize:'0.7rem', fontWeight:700, color:'var(--neon-green)', marginBottom:6 }}>PRIMARY</div>
                  <div style={{ fontWeight:700 }}>{primary.providerName}</div>
                  <div style={{ fontSize:'0.85rem', color:'var(--text-secondary)' }}>{formatCurrency(primary.fare)}{/* · {formatETA(primary.eta)} */}</div>
                </div>
                {backup && (
                  <div style={{ padding:'14px', borderRadius:'var(--radius-md)', background:'rgba(236,72,153,0.08)', border:'1px solid rgba(236,72,153,0.2)', textAlign:'center' }}>
                    <div style={{ fontSize:'0.7rem', fontWeight:700, color:'var(--neon-pink)', marginBottom:6 }}>BACKUP</div>
                    <div style={{ fontWeight:700 }}>{backup.providerName}</div>
                    <div style={{ fontSize:'0.85rem', color:'var(--text-secondary)' }}>{formatCurrency(backup.fare)}</div>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3">
                <button className="btn btn-primary btn-lg w-full" onClick={handleBookBoth} disabled={booking}>
                  {booking ? '⏳ Booking...' : '✅ Confirm & Book Both'}
                </button>
                <button className="btn btn-secondary w-full" onClick={() => setShowConfirm(false)}>
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatChip({ icon, value, label, highlight }) {
  return (
    <div style={{
      textAlign:'center', padding:'10px 8px', borderRadius:'var(--radius-sm)',
      background: highlight ? 'rgba(16,185,129,0.08)' : 'var(--bg-card)',
      border: `1px solid ${highlight ? 'rgba(16,185,129,0.2)' : 'var(--border)'}`,
    }}>
      <div style={{ fontSize:'0.7rem', color:'var(--text-muted)', marginBottom:2 }}>{label}</div>
      <div style={{ fontWeight:700, fontSize:'0.9rem', color: highlight ? 'var(--neon-green)' : 'var(--text-primary)' }}>
        {icon} {value}
      </div>
    </div>
  );
}
