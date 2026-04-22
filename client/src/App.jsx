import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import SplashScreen from './components/SplashScreen';
import AuthScreen from './components/AuthScreen';
import NavBar from './components/NavBar';
import ChatBot from './components/ChatBot';
import AlertSystem from './components/AlertSystem';
import HomeScreen from './screens/HomeScreen';
import ResultsScreen from './screens/ResultsScreen';
import TrackingScreen from './screens/TrackingScreen';
import HistoryScreen from './screens/HistoryScreen';
import SettingsScreen from './screens/SettingsScreen';
import HowToUse from './screens/HowToUse';
import TermsScreen from './screens/TermsScreen';
import ProfileScreen from './screens/ProfileScreen';
import AdminScreen from './screens/AdminScreen';

const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
  exit:    { opacity: 0, x: -20, transition: { duration: 0.2 } },
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function AppInner() {
  const { user } = useApp();
  const [splash, setSplash] = useState(true);
  const [screen, setScreen] = useState('home'); // home | results | track | history | settings | howto | terms | profile | admin

  useEffect(() => {
    // Hidden entry for Admin Portal
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true') {
      setScreen('admin');
    }
  }, []);

  const NAV_SCREENS = ['home', 'track', 'history', 'settings'];

  const navigate = (dest) => setScreen(dest);

  const renderScreen = () => {
    switch (screen) {
      case 'home':     return <HomeScreen    key="home"    onNavigate={navigate} />;
      case 'results':  return <ResultsScreen key="results" onNavigate={navigate} />;
      case 'track':    return <TrackingScreen key="track"  onNavigate={navigate} />;
      case 'history':  return <HistoryScreen  key="history" />;
      case 'settings': return <SettingsScreen key="settings" onNavigate={navigate} />;
      case 'howto':    return <HowToUse       key="howto"  onBack={() => navigate('settings')} />;
      case 'terms':    return <TermsScreen    key="terms"  onBack={() => navigate('settings')} />;
      case 'profile':  return <ProfileScreen  key="profile" onNavigate={navigate} />;
      case 'admin':    return <AdminScreen    key="admin"   onNavigate={navigate} />;
      default:         return <HomeScreen    key="home"   onNavigate={navigate} />;
    }
  };

  // Splash
  if (splash) return <SplashScreen onDone={() => setSplash(false)} />;

  // Auth gate
  if (!user) return <AuthScreen />;

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', position: 'relative', display: 'flex', flexDirection: 'column' }}>
      {/* Global Top Bar */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(6, 6, 15, 0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border)',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Good {getGreeting()},</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: 2, color: 'var(--text-primary)' }}>{user?.name} 👋</div>
        </div>
        <div
          className="glass-card"
          style={{ padding:'8px 14px', cursor:'pointer', display:'flex', alignItems:'center', gap:8, borderRadius:'var(--radius-full)' }}
          onClick={() => navigate('profile')}
        >
          <span style={{ fontSize:'1.2rem' }}>👤</span>
          <span style={{ fontSize:'0.8rem', fontWeight:600 }}>Profile</span>
        </div>
      </div>

      {/* Alert System */}
      <AlertSystem onNavigate={navigate} />

      {/* Page Content */}
      <div style={{ flex: 1, position: 'relative' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Nav — only for main tabs */}
      {NAV_SCREENS.includes(screen) && (
        <NavBar active={screen} onNavigate={navigate} />
      )}

      {/* Floating AI Chatbot — always visible after auth */}
      <ChatBot />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
