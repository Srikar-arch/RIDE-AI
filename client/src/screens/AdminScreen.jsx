import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function AdminScreen({ onNavigate }) {
  const [data, setData] = useState({ bookings: [], users: [], stats: {} });
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const savedPass = sessionStorage.getItem('admin-pass');
    if (savedPass) {
      setIsAuthenticated(true);
      fetchData(savedPass);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const json = await res.json();
      
      if (json.success) {
        setIsAuthenticated(true);
        sessionStorage.setItem('admin-pass', password);
        fetchData(password);
      } else {
        setError('Incorrect admin password');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async (authPass) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/data', {
        headers: { 'admin-auth': authPass }
      });
      const json = await res.json();
      if (json.success) setData(json);
      else {
        setIsAuthenticated(false);
        sessionStorage.removeItem('admin-pass');
      }
    } catch (err) {
      console.error('Failed to fetch admin data', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0f' }}>
        <motion.div 
          className="glass-card" 
          style={{ padding: '40px', width: '100%', maxWidth: '400px', textAlign: 'center' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🔐</div>
          <h2 style={{ marginBottom: '8px' }}>Admin Login</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>Enter password to access command center.</p>
          
          <form onSubmit={handleLogin}>
            <input 
              type="password" 
              className="input-field" 
              placeholder="Admin Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ marginBottom: '16px' }}
            />
            {error && <p style={{ color: '#f87171', fontSize: '0.8rem', marginBottom: '16px' }}>{error}</p>}
            <button className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? 'Verifying...' : 'Login →'}
            </button>
          </form>
          <button 
            style={{ background: 'none', border: 'none', color: '#666', marginTop: '20px', cursor: 'pointer', fontSize: '0.8rem' }}
            onClick={() => onNavigate('home')}
          >
            Return to Site
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="page" style={{ padding: '24px', background: '#0a0a0f' }}>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>Admin Command Center 🛠️</h1>
          <p style={{ color: 'var(--text-muted)' }}>Real-time monitoring of RYDE AI systems.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={() => {
            sessionStorage.removeItem('admin-pass');
            setIsAuthenticated(false);
          }}>Logout</button>
          <button className="btn btn-secondary" onClick={() => onNavigate('home')}>Exit Admin</button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-20">
          <div className="animate-spin" style={{ fontSize: '2rem' }}>⚙️</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '24px' }}>
          {/* Stats Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <StatCard title="Total Bookings" value={data.stats.totalBookings} color="var(--neon-purple)" />
            <StatCard title="Active Users" value={data.stats.totalUsers} color="var(--neon-blue)" />
            <StatCard title="Live Rides" value={data.stats.activeRides} color="var(--neon-green)" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
            {/* Bookings Table */}
            <div className="glass-card" style={{ padding: '20px', overflowX: 'auto' }}>
              <h3 style={{ marginBottom: '16px' }}>Recent Bookings</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #ffffff1a' }}>
                    <th style={{ padding: '12px' }}>ID</th>
                    <th style={{ padding: '12px' }}>Pickup</th>
                    <th style={{ padding: '12px' }}>Destination</th>
                    <th style={{ padding: '12px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.bookings.map(b => (
                    <tr key={b.bookingId} style={{ borderBottom: '1px solid #ffffff05' }}>
                      <td style={{ padding: '12px', fontWeight: 600 }}>{b.bookingId}</td>
                      <td style={{ padding: '12px' }}>{b.pickup}</td>
                      <td style={{ padding: '12px' }}>{b.destination}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ 
                          padding: '4px 8px', borderRadius: '4px', fontSize: '0.7rem',
                          background: b.status === 'booked' ? '#10b98122' : '#f59e0b22',
                          color: b.status === 'booked' ? '#10b981' : '#f59e0b'
                        }}>
                          {b.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {data.bookings.length === 0 && <tr><td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#666' }}>No bookings yet.</td></tr>}
                </tbody>
              </table>
            </div>

            {/* Users List */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <h3 style={{ marginBottom: '16px' }}>Users</h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                {data.users.map(u => (
                  <div key={u.userId} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', borderRadius: '8px', background: '#ffffff05' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {u.name.charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{u.name}</div>
                      <div style={{ fontSize: '0.7rem', color: '#666' }}>{u.phone || u.email}</div>
                    </div>
                  </div>
                ))}
                {data.users.length === 0 && <p style={{ textAlign: 'center', color: '#666', fontSize: '0.8rem' }}>No users registered.</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, color }) {
  return (
    <div className="glass-card" style={{ padding: '20px', borderLeft: `4px solid ${color}` }}>
      <div style={{ color: '#666', fontSize: '0.8rem', marginBottom: '4px' }}>{title}</div>
      <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{value}</div>
    </div>
  );
}
