import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

export default function ProfileScreen({ onNavigate }) {
  const { user, setUser, t } = useApp();

  const handleLogout = () => {
    localStorage.removeItem('ryde_user');
    setUser(null);
    onNavigate('home');
  };

  const stats = [
    { label: 'Rides', value: '12', icon: '🚗' },
    { label: 'Rating', value: '4.9', icon: '⭐' },
    { label: 'Saved', value: '₹1.2k', icon: '💰' },
  ];

  return (
    <div className="page">
      <div className="page-header" style={{ textAlign: 'center', paddingTop: '40px' }}>
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ 
            width: 100, height: 100, borderRadius: '50%', background: 'var(--gradient-primary)',
            margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '3rem', border: '4px solid var(--bg-secondary)', boxShadow: 'var(--shadow-glow)'
          }}
        >
          👤
        </motion.div>
        <h2>{user?.name || 'User'}</h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{user?.email || '+91 98765 43210'}</p>
      </div>

      <div className="page-content">
        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          {stats.map(s => (
            <div key={s.label} className="glass-card" style={{ padding: '16px 8px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>{s.icon}</div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{s.value}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Action List */}
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <ProfileAction icon="💳" label="Payment Methods" />
          <ProfileAction icon="🏠" label="Saved Places" />
          <ProfileAction icon="🛡️" label="Privacy & Security" />
          <ProfileAction icon="🎧" label="Help & Support" />
        </div>

        <button 
          className="btn btn-danger w-full" 
          onClick={handleLogout}
          style={{ marginTop: '20px', fontWeight: 700 }}
        >
          🚪 Logout from Ryde
        </button>

        <p style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '20px' }}>
          Ryde v2.4.0 (Advanced) • Made with ❤️
        </p>
      </div>
    </div>
  );
}

function ProfileAction({ icon, label }) {
  return (
    <div style={{ 
      display: 'flex', alignItems: 'center', gap: '14px', padding: '18px 20px',
      borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: '0.2s'
    }}
    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
    onMouseLeave={e => e.currentTarget.style.background = 'none'}
    >
      <span style={{ fontSize: '1.2rem' }}>{icon}</span>
      <span style={{ flex: 1, fontWeight: 600, fontSize: '0.9rem' }}>{label}</span>
      <span style={{ color: 'var(--text-muted)' }}>›</span>
    </div>
  );
}
