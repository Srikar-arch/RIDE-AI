import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { cancelRide, activateBackup } from '../services/api';
import { formatCurrency, formatETA } from '../utils/helpers';

// Simulated map with animated driver dot
function MapSimulator({ driverPos }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width = canvas.offsetWidth;
    const H = canvas.height = canvas.offsetHeight;

    // Background
    ctx.fillStyle = '#0d0d2b';
    ctx.fillRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = 'rgba(139,92,246,0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

    // Route line
    ctx.setLineDash([6,3]);
    ctx.strokeStyle = 'rgba(139,92,246,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W*0.15, H*0.8);
    ctx.bezierCurveTo(W*0.3, H*0.3, W*0.7, H*0.6, W*0.85, H*0.2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Pickup dot
    ctx.beginPath();
    ctx.arc(W*0.15, H*0.8, 8, 0, Math.PI*2);
    ctx.fillStyle = '#10b981';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Destination dot
    ctx.beginPath();
    ctx.arc(W*0.85, H*0.2, 8, 0, Math.PI*2);
    ctx.fillStyle = '#8b5cf6';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Driver dot (animated position along route)
    const t = driverPos;
    const bx = (1-t)**3 * W*0.15 + 3*(1-t)**2*t * W*0.3 + 3*(1-t)*t**2*W*0.7 + t**3*W*0.85;
    const by = (1-t)**3 * H*0.8 + 3*(1-t)**2*t * H*0.3 + 3*(1-t)*t**2*H*0.6 + t**3*H*0.2;

    // Glow
    const gradient = ctx.createRadialGradient(bx, by, 2, bx, by, 20);
    gradient.addColorStop(0, 'rgba(59,130,246,0.5)');
    gradient.addColorStop(1, 'transparent');
    ctx.beginPath();
    ctx.arc(bx, by, 20, 0, Math.PI*2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Car icon
    ctx.beginPath();
    ctx.arc(bx, by, 9, 0, Math.PI*2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🚗', bx-1, by);
  }, [driverPos]);

  return (
    <div className="map-container">
      <canvas ref={canvasRef} style={{ width:'100%', height:'100%' }} />
      <div style={{
        position:'absolute', top:12, left:12,
        background:'rgba(0,0,0,0.6)', backdropFilter:'blur(8px)',
        padding:'6px 12px', borderRadius:'var(--radius-sm)',
        fontSize:'0.72rem', fontWeight:600, color:'var(--neon-blue)',
        border:'1px solid rgba(59,130,246,0.2)',
      }}>
        🔴 LIVE
      </div>
    </div>
  );
}

export default function TrackingScreen({ onNavigate }) {
  const {
    primaryRide, setPrimaryRide,
    backupRide, setBackupRide,
    bookingStatus, setBookingStatus,
    showAlert,
  } = useApp();

  const [driverPos, setDriverPos] = useState(0.05);
  const [popup, setPopup] = useState(null); // 'cancel-primary' | 'cancel-backup' | 'activate-backup'
  const [actionLoading, setActionLoading] = useState(false);
  const driverInterval = useRef(null);

  // Simulate driver moving towards user
  useEffect(() => {
    if (!primaryRide || bookingStatus !== 'booked') return;
    driverInterval.current = setInterval(() => {
      setDriverPos(p => {
        if (p >= 0.99) {
          clearInterval(driverInterval.current);
          return 0.99;
        }
        return p + 0.003;
      });
    }, 400);
    return () => clearInterval(driverInterval.current);
  }, [primaryRide, bookingStatus]);

  // Random alert simulation
  useEffect(() => {
    if (!primaryRide) return;
    const t = setTimeout(() => {
      showAlert({
        type: 'warning',
        message: '⚠️ Traffic detected on your route! Continue or switch ride?',
        actions: [
          { label: 'Continue', action: 'dismiss' },
          { label: 'Switch', action: 'navigate-home' },
        ],
      });
    }, 8000);
    return () => clearTimeout(t);
  }, [primaryRide]);

  if (!primaryRide) {
    return (
      <div className="page" style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:20, padding:32 }}>
        <div style={{ fontSize:'4rem' }}>🗺️</div>
        <h3 style={{ textAlign:'center' }}>No active ride</h3>
        <p style={{ textAlign:'center', fontSize:'0.875rem' }}>Book a ride to see live tracking here.</p>
        <button className="btn btn-primary" onClick={() => onNavigate('home')}>Book a Ride</button>
      </div>
    );
  }

  const handleCancelPrimary = async () => {
    setActionLoading(true);
    await cancelRide({ bookingId: primaryRide.bookingId, rideId: primaryRide.id, type: 'primary', userId: 'mock' });
    showAlert({ type: 'warning', message: 'Primary ride cancelled.', autoDismiss: 2000 });
    if (backupRide) {
      setPopup('activate-backup');
    } else {
      setPrimaryRide(null);
      setBookingStatus(null);
    }
    setActionLoading(false);
  };

  const handleActivateBackup = async () => {
    setActionLoading(true);
    await activateBackup({ bookingId: primaryRide.bookingId });
    setPrimaryRide({ ...backupRide, status: 'booked' });
    setBackupRide(null);
    setDriverPos(0.05);
    setPopup(null);
    showAlert({ type: 'success', message: '✅ Backup ride activated!', autoDismiss: 2500 });
    setActionLoading(false);
  };

  const handleCancelBackup = async () => {
    setActionLoading(true);
    await cancelRide({ bookingId: primaryRide.bookingId, rideId: backupRide.id, type: 'backup', userId: 'mock' });
    setBackupRide(null);
    setPopup(null);
    showAlert({ type: 'success', message: 'Backup cancelled.', autoDismiss: 2000 });
    setActionLoading(false);
  };

  const eta = Math.max(1, Math.round(primaryRide.eta * (1 - driverPos)));

  return (
    <div className="page">
      <div className="page-header">
        <h2 style={{ marginBottom:4 }}>Live Tracking 📍</h2>
        <p style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>
          Booking #{primaryRide.bookingId}
        </p>
      </div>

      <div className="page-content">
        {/* Map */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}>
          <MapSimulator driverPos={driverPos} />
        </motion.div>

        {/* ETA Bar */}
        <div style={{
          padding:'16px 20px', borderRadius:'var(--radius-md)',
          background:'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(59,130,246,0.08))',
          border:'1px solid rgba(16,185,129,0.2)',
          display:'flex', alignItems:'center', justifyContent:'space-between',
        }}>
          <div>
            <div style={{ fontSize:'0.7rem', color:'var(--text-muted)', fontWeight:600 }}>ARRIVING IN</div>
            <div style={{ fontSize:'2rem', fontWeight:800, color:'var(--neon-green)' }}>{eta} min</div>
          </div>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>Progress</div>
            <div style={{ fontSize:'0.9rem', fontWeight:700 }}>{Math.round(driverPos*100)}%</div>
          </div>
        </div>

        {/* Primary Ride Card */}
        <motion.div className="glass-card" style={{ padding:20 }} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>
          <div className="flex items-center justify-between" style={{ marginBottom:16 }}>
            <div className="flex items-center gap-3" style={{ gap:12 }}>
              <div style={{
                width:44, height:44, borderRadius:12,
                background:'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.2))',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem'
              }}>
                {primaryRide.logo}
              </div>
              <div>
                <div style={{ fontWeight:700 }}>{primaryRide.providerName}</div>
                <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{primaryRide.vehicleNo}</div>
              </div>
            </div>
            <span style={{
              padding:'4px 12px', borderRadius:'var(--radius-full)',
              background:'rgba(16,185,129,0.15)', color:'var(--neon-green)',
              fontSize:'0.7rem', fontWeight:700, border:'1px solid rgba(16,185,129,0.3)',
            }}>✅ PRIMARY</span>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:16 }}>
            <InfoBox icon="👤" label="Driver" value={primaryRide.driverName} />
            <InfoBox icon="🔑" label="OTP" value={primaryRide.otp} accent />
            <InfoBox icon="💰" label="Fare" value={formatCurrency(primaryRide.fare)} />
          </div>

          {/* Progress bar */}
          <div style={{ height:4, background:'var(--border)', borderRadius:2, marginBottom:16, overflow:'hidden' }}>
            <motion.div
              style={{ height:'100%', background:'var(--gradient-primary)', borderRadius:2 }}
              animate={{ width: `${driverPos * 100}%` }}
              transition={{ duration:0.5 }}
            />
          </div>

          <button
            className="btn btn-danger w-full btn-sm"
            onClick={() => setPopup('cancel-primary')}
          >
            Cancel Primary Ride
          </button>
        </motion.div>

        {/* Backup Ride Card */}
        {backupRide && (
          <motion.div
            className="glass-card"
            style={{ padding:20, borderColor:'rgba(236,72,153,0.3)' }}
            initial={{ opacity:0, y:16 }}
            animate={{ opacity:1, y:0 }}
            transition={{ delay:0.1 }}
          >
            <div className="flex items-center justify-between" style={{ marginBottom:12 }}>
              <div className="flex items-center" style={{ gap:12 }}>
                <div style={{
                  width:40, height:40, borderRadius:12,
                  background:'rgba(236,72,153,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem'
                }}>
                  {backupRide.logo}
                </div>
                <div>
                  <div style={{ fontWeight:700, fontSize:'0.9rem' }}>{backupRide.providerName}</div>
                  <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>Standing by</div>
                </div>
              </div>
              <span style={{
                padding:'4px 12px', borderRadius:'var(--radius-full)',
                background:'rgba(236,72,153,0.15)', color:'var(--neon-pink)',
                fontSize:'0.7rem', fontWeight:700,
              }}>🔒 BACKUP</span>
            </div>

            <p style={{ fontSize:'0.78rem', color:'var(--text-secondary)', marginBottom:12 }}>
              Fare: {formatCurrency(backupRide.fare)} · ETA: ~{formatETA(backupRide.eta)}
            </p>

            <button
              className="btn btn-secondary w-full btn-sm"
              onClick={() => setPopup('cancel-backup')}
            >
              Cancel Backup Ride
            </button>
          </motion.div>
        )}
      </div>

      {/* Popups */}
      <AnimatePresence>
        {popup && (
          <motion.div
            className="overlay"
            initial={{ opacity:0 }}
            animate={{ opacity:1 }}
            exit={{ opacity:0 }}
          >
            <motion.div
              className="modal"
              initial={{ y:80, opacity:0 }}
              animate={{ y:0, opacity:1 }}
              exit={{ y:80, opacity:0 }}
              transition={{ type:'spring', damping:20 }}
            >
              <div className="modal-handle" />

              {popup === 'cancel-primary' && (
                <>
                  <div style={{ textAlign:'center', marginBottom:20 }}>
                    <div style={{ fontSize:'3rem', marginBottom:8 }}>⚠️</div>
                    <h3>Cancel Primary Ride?</h3>
                    <p style={{ fontSize:'0.85rem', marginTop:8 }}>
                      {backupRide
                        ? 'You have a backup ready. You can activate it immediately.'
                        : 'No backup available. You\'ll need to book a new ride.'}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <button className="btn btn-danger w-full" onClick={handleCancelPrimary} disabled={actionLoading}>
                      {actionLoading ? '⏳ Cancelling...' : 'Yes, Cancel Primary'}
                    </button>
                    <button className="btn btn-secondary w-full" onClick={() => setPopup(null)}>Keep Riding</button>
                  </div>
                </>
              )}

              {popup === 'cancel-backup' && (
                <>
                  <div style={{ textAlign:'center', marginBottom:20 }}>
                    <div style={{ fontSize:'3rem', marginBottom:8 }}>🔒</div>
                    <h3>Cancel Backup Ride?</h3>
                    <p style={{ fontSize:'0.85rem', marginTop:8 }}>
                      Your primary ride is on the way. Are you sure you want to remove the backup?
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <button className="btn btn-danger w-full" onClick={handleCancelBackup} disabled={actionLoading}>
                      {actionLoading ? '⏳...' : 'Yes, Cancel Backup'}
                    </button>
                    <button className="btn btn-secondary w-full" onClick={() => setPopup(null)}>Keep Backup</button>
                  </div>
                </>
              )}

              {popup === 'activate-backup' && (
                <>
                  <div style={{ textAlign:'center', marginBottom:20 }}>
                    <div style={{ fontSize:'3rem', marginBottom:8 }}>🚀</div>
                    <h3>Primary Cancelled</h3>
                    <p style={{ fontSize:'0.85rem', marginTop:8 }}>
                      What would you like to do?
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <button className="btn btn-success w-full" onClick={handleActivateBackup} disabled={actionLoading}>
                      {actionLoading ? '⏳ Activating...' : `✅ Activate ${backupRide?.providerName} Backup`}
                    </button>
                    <button className="btn btn-secondary w-full" onClick={() => { setPopup(null); setPrimaryRide(null); setBookingStatus(null); onNavigate('home'); }}>
                      Find New Ride
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoBox({ icon, label, value, accent }) {
  return (
    <div style={{
      textAlign:'center', padding:'10px 8px', borderRadius:'var(--radius-sm)',
      background: accent ? 'rgba(139,92,246,0.1)' : 'var(--bg-card)',
      border: `1px solid ${accent ? 'rgba(139,92,246,0.25)' : 'var(--border)'}`,
    }}>
      <div style={{ fontSize:'0.68rem', color:'var(--text-muted)', marginBottom:3 }}>{label}</div>
      <div style={{ fontWeight:700, fontSize:'0.9rem', color: accent ? 'var(--neon-purple)' : 'var(--text-primary)' }}>
        {icon} {value}
      </div>
    </div>
  );
}
