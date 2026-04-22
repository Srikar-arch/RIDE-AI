import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

export default function ProfileScreen({ onNavigate }) {
  const { user, logout } = useApp();

  if (!user) return null;

  return (
    <div className="page" style={{ paddingTop: 0 }}>
      <div className="page-content">
        <button
          onClick={() => onNavigate('home')}
          style={{
            background: 'none', border: 'none', color: 'var(--neon-purple)',
            fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer',
            textAlign: 'left', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6
          }}
        >
          ← Back to Home
        </button>

        <motion.div
          className="glass-card"
          style={{ padding: 24, textAlign: 'center' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div style={{
            width: 80, height: 80, borderRadius: '50%', background: 'var(--gradient-button)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2.5rem', margin: '0 auto 16px', color: '#fff',
            boxShadow: '0 8px 24px rgba(139,92,246,0.4)'
          }}>
            {user.name ? user.name.charAt(0).toUpperCase() : '👤'}
          </div>
          
          <h2 style={{ fontSize: '1.6rem', marginBottom: 4 }}>{user.name}</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            User ID: {user.id}
          </p>

          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'left' }}>
            <div className="input-group">
              <span className="input-icon">📱</span>
              <div className="input-field" style={{ display: 'flex', alignItems: 'center', color: 'var(--text-primary)' }}>
                {user.phone ? `+91 ${user.phone}` : 'No phone linked'}
              </div>
            </div>

            <div className="input-group">
              <span className="input-icon">✉️</span>
              <div className="input-field" style={{ display: 'flex', alignItems: 'center', color: 'var(--text-primary)' }}>
                {user.email || 'No email linked'}
              </div>
            </div>

            <div className="input-group">
              <span className="input-icon">📅</span>
              <div className="input-field" style={{ display: 'flex', alignItems: 'center', color: 'var(--text-primary)' }}>
                Joined: {new Date(user.createdAt).toLocaleDateString()}
              </div>
            </div>
            
            <div className="input-group">
              <span className="input-icon">🚗</span>
              <div className="input-field" style={{ display: 'flex', alignItems: 'center', color: 'var(--text-primary)' }}>
                Total Rides: {user.rides || 0}
              </div>
            </div>
          </div>

          <button 
            className="btn btn-danger w-full btn-lg" 
            style={{ marginTop: 32 }}
            onClick={() => {
              logout();
            }}
          >
            Logout
          </button>
        </motion.div>
      </div>
    </div>
  );
}
