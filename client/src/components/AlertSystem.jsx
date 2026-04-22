import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';

export default function AlertSystem({ onNavigate }) {
  const { activeAlert, dismissAlert } = useApp();

  return (
    <AnimatePresence>
      {activeAlert && (
        <motion.div
          className={`alert-toast ${activeAlert.type || 'warning'}`}
          initial={{ opacity: 0, y: -40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          style={{ zIndex: 600 }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: activeAlert.actions ? 8 : 0 }}>
              {activeAlert.message}
            </div>
            {activeAlert.actions && (
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                {activeAlert.actions.map((action, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      dismissAlert();
                      if (action.action === 'navigate-home' && onNavigate) onNavigate('home');
                    }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      border: '1px solid currentColor',
                      background: i === 0 ? 'currentColor' : 'transparent',
                      color: i === 0 ? 'var(--bg-primary)' : 'inherit',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: 'var(--font)',
                    }}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          {!activeAlert.actions && (
            <button
              onClick={dismissAlert}
              style={{ background:'none', border:'none', cursor:'pointer', color:'currentColor', fontSize:'1rem', padding:4 }}
            >
              ✕
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
