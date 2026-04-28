import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/helpers';

export default function HistoryScreen() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, t } = useApp();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch('/api/bookings', {
          headers: { 'Authorization': `Bearer ${user?.token}` }
        });
        const data = await res.json();
        setBookings(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error('History fetch failed');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [user]);

  return (
    <div className="page">
      <div className="page-header">
        <h2 style={{ marginBottom: 4 }}>Ride History 🕒</h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Your past and current Ryde journeys</p>
      </div>

      <div className="page-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Loading rides...</div>
        ) : bookings.length === 0 ? (
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📭</div>
            <h3>No rides yet</h3>
            <p>Your journey history will appear here once you start riding.</p>
          </div>
        ) : (
          bookings.map((booking, idx) => (
            <motion.div 
              key={booking.bookingId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="glass-card" 
              style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="ride-badge cheapest" style={{ fontSize: '0.6rem' }}>{booking.status.replace('_', ' ').toUpperCase()}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(booking.createdAt).toLocaleDateString()}</div>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div style={{ fontSize: '1.5rem' }}>{booking.mode === 'car' ? '🚗' : booking.mode === 'auto' ? '🛺' : '🏍️'}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{booking.provider.toUpperCase()}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {booking.pickup} → {booking.destination}
                  </div>
                </div>
                <div style={{ fontWeight: 800, color: 'var(--neon-green)' }}>{formatCurrency(booking.price)}</div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>ID: {booking.bookingId}</span>
                <span style={{ color: 'var(--neon-blue)', fontWeight: 600 }}>View Details →</span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
