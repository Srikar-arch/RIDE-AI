import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';

const LANGUAGES = [
  { code: 'en', label: '🇬🇧 English' },
  { code: 'hi', label: '🇮🇳 Hindi' },
  { code: 'ta', label: '🇮🇳 Tamil' },
  { code: 'te', label: '🇮🇳 Telugu' },
  { code: 'kn', label: '🇮🇳 Kannada' },
];

export default function SettingsScreen({ onNavigate }) {
  const { theme, toggleTheme, user, notifications, setNotifications, language, setLanguage, logout, t } = useApp();

  const container = { hidden:{}, visible:{ transition:{ staggerChildren:0.06 } } };
  const item = { hidden:{ opacity:0, y:16 }, visible:{ opacity:1, y:0 } };

  return (
    <div className="page">
      <div className="page-header">
        <h2 style={{ marginBottom:4 }}>{t('settings')} ⚙️</h2>
        <p style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>Personalize your RYDE AI experience</p>
      </div>

      <div className="page-content">
        {/* Profile Summary */}
        <motion.div
          className="glass-card"
          style={{ padding:20, display:'flex', alignItems:'center', gap:16 }}
          initial={{ opacity:0, y:16 }}
          animate={{ opacity:1, y:0 }}
        >
          <div style={{
            width:60, height:60, borderRadius:'50%',
            background:'var(--gradient-button)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:'1.6rem', fontWeight:800, color:'#fff',
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:700, fontSize:'1.1rem' }}>{user?.name}</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>
              {user?.phone || user?.email}
            </div>
            <div style={{ fontSize:'0.7rem', color:'var(--neon-purple)', marginTop:2 }}>
              ID: {user?.userId}
            </div>
          </div>
        </motion.div>

        {/* Settings Groups */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="flex flex-col gap-3"
        >
          {/* Theme */}
          <motion.div variants={item}>
            <div className="section-label" style={{ marginBottom:10 }}>{t('appearance')}</div>
            <div className="settings-item">
              <div className="settings-left">
                <div className="settings-icon" style={{ background:'rgba(139,92,246,0.15)' }}>🎨</div>
                <div>
                  <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{t('theme')}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>
                    Currently: {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
                  </div>
                </div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={theme === 'dark'} onChange={toggleTheme} />
                <span className="switch-slider" />
              </label>
            </div>
          </motion.div>

          {/* Notifications */}
          <motion.div variants={item}>
            <div className="section-label" style={{ marginBottom:10 }}>{t('notifications')}</div>
            <div className="settings-item">
              <div className="settings-left">
                <div className="settings-icon" style={{ background:'rgba(59,130,246,0.15)' }}>🔔</div>
                <div>
                  <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{t('notifications')}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>Ride updates, alerts</div>
                </div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={notifications} onChange={e => setNotifications(e.target.checked)} />
                <span className="switch-slider" />
              </label>
            </div>
          </motion.div>

          {/* Language */}
          <motion.div variants={item}>
            <div className="section-label" style={{ marginBottom:10 }}>{t('language')}</div>
            <div className="glass-card" style={{ padding:16, overflow:'hidden' }}>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {LANGUAGES.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    style={{
                      padding:'8px 14px', borderRadius:'var(--radius-full)',
                      border:`1.5px solid ${language === lang.code ? 'var(--neon-purple)' : 'var(--border)'}`,
                      background: language === lang.code ? 'rgba(139,92,246,0.15)' : 'var(--bg-card)',
                      color: language === lang.code ? 'var(--neon-purple)' : 'var(--text-secondary)',
                      fontSize:'0.8rem', fontWeight:600, cursor:'pointer', fontFamily:'var(--font)',
                      transition:'all 0.2s',
                    }}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Navigation Quick Links */}
          <motion.div variants={item}>
            <div className="section-label" style={{ marginBottom:10 }}>{t('info')}</div>
            <div className="flex flex-col gap-3">
              {[
                { icon:'📘', label:t('how_to'), sub:'Step-by-step guide', screen:'howto' },
                { icon:'📜', label:t('terms'), sub:'Usage policies', screen:'terms' },
                { icon:'🔒', label:t('privacy'), sub:'Data protection', screen:'terms' },
              ].map(item => (
                <button
                  key={item.label}
                  className="settings-item"
                  style={{ width:'100%', cursor:'pointer', textAlign:'left' }}
                  onClick={() => onNavigate(item.screen)}
                >
                  <div className="settings-left">
                    <div className="settings-icon" style={{ background:'rgba(6,182,212,0.12)' }}>{item.icon}</div>
                    <div>
                      <div style={{ fontWeight:600, fontSize:'0.9rem' }}>{item.label}</div>
                      <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{item.sub}</div>
                    </div>
                  </div>
                  <span style={{ color:'var(--text-muted)' }}>›</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* App Info */}
          <motion.div variants={item}>
            <div className="glass-card" style={{ padding:16, textAlign:'center' }}>
              <div style={{ fontSize:'1.8rem', fontWeight:900, background:'var(--gradient-primary)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', marginBottom:4 }}>
                RYDE AI
              </div>
              <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>Version 1.0.0 · Production Build</div>
              <div style={{ fontSize:'0.7rem', color:'var(--text-muted)', marginTop:4 }}>Built with ❤️ for every rider</div>
            </div >
          </motion.div>

          {/* Logout */}
          <motion.div variants={item}>
            <button
              className="btn btn-danger w-full"
              onClick={logout}
            >
              🚪 {t('logout')}
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
