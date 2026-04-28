import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from '../firebaseConfig';
import { useApp } from '../context/AppContext';

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
};

export default function AuthScreen() {
  const { setUser, t } = useApp();
  const [authMode, setAuthMode] = useState('phone'); // phone | email
  const [step, setStep] = useState('identify'); // identify | login | register | forgot | reset

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const otpRefs = useRef([]);
  const [confirmationResult, setConfirmationResult] = useState(null);

  useEffect(() => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
      });
    }
  }, []);

  const checkUser = async () => {
    if (!identifier) return setError('Please enter your ' + authMode);
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/check-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, type: authMode })
      });
      const data = await res.json();
      if (data.exists) {
        setStep('login');
      } else {
        setStep('register');
      }
    } catch (err) { setError('Connection error'); }
    finally { setLoading(false); }
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!password) return setError('Please enter your password');
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, type: authMode, password })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
      } else {
        setError(data.error);
      }
    } catch (err) { setError('Login failed'); }
    finally { setLoading(false); }
  };

  const sendLoginOtp = async () => {
    if (authMode === 'email') return setError('Email OTP via Firebase requires extra setup. Please use Phone.');
    setLoading(true);
    setError('');
    try {
      const formattedPhone = identifier.startsWith('+') ? identifier : `+91${identifier}`;
      const result = await signInWithPhoneNumber(auth, formattedPhone, window.recaptchaVerifier);
      setConfirmationResult(result);
      setStep('login_otp');
      setOtp(['', '', '', '', '', '']);
    } catch (err) {
      console.error(err);
      setError('Firebase Error: ' + err.message);
    }
    finally { setLoading(false); }
  };

  const handleLoginOtp = async (e) => {
    e?.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length < 6) return setError('Please enter the 6-digit OTP');
    setLoading(true);
    setError('');
    try {
      // 1. Verify OTP with Firebase
      const result = await confirmationResult.confirm(otpCode);
      const idToken = await result.user.getIdToken();

      // 2. Verify Firebase Token with our Backend
      const res = await fetch('/api/verify-firebase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
      } else {
        setError(data.error);
      }
    } catch (err) { setError('Invalid OTP or Verification Failed'); }
    finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e?.preventDefault();
    if (!name || !password) return setError('All fields are required');
    setLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, identifier, type: authMode, password })
      });
      const data = await res.json();
      if (data.success) setUser(data.user);
      else setError(data.error);
    } catch (err) { setError('Registration failed'); }
    finally { setLoading(false); }
  };

  const requestReset = async () => {
    setLoading(true);
    try {
      await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, type: authMode })
      });
      setStep('reset');
    } catch (err) { setError('Failed to send OTP'); }
    finally { setLoading(false); }
  };

  const handleReset = async () => {
    const otpCode = otp.join('');
    if (otpCode.length < 6 || !newPassword) return setError('Please enter OTP and new password');
    setLoading(true);
    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, type: authMode, otp: otpCode, newPassword })
      });
      const data = await res.json();
      if (data.success) {
        setStep('login');
        setOtp(['', '', '', '', '', '']);
        setPassword('');
        setError('Password reset successful! Please login.');
      } else setError(data.error);
    } catch (err) { setError('Reset failed'); }
    finally { setLoading(false); }
  };

  const handleOtpChange = (v, i) => {
    const newOtp = [...otp];
    newOtp[i] = v.slice(-1);
    setOtp(newOtp);
    if (v && i < 5) otpRefs.current[i + 1]?.focus();
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--gradient-hero)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="splash-grid" style={{ opacity: 0.3 }} />

      <div style={{ width: '100%', maxWidth: 400, zIndex: 1, position: 'relative' }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
          <div className="splash-logo animate-pulse-glow" style={{ width: 50, height: 50, borderRadius: 12 }}>R</div>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', margin: 0 }}>Ryde</h1>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>ONE APP. EVERY RIDE.</p>
          </div>
        </div>

        <div id="recaptcha-container"></div>
        <AnimatePresence mode="wait">
          {step === 'identify' && (
            <motion.div key="id" variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="glass-card" style={{ padding: '32px' }}>
              <h2 style={{ marginBottom: '8px' }}>{t('welcome')}</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '24px' }}>{t('get_started')}</p>
              <div className="toggle-switch" style={{ marginBottom: '24px' }}>
                <button className={`toggle-option ${authMode === 'phone' ? 'active' : ''}`} onClick={() => setAuthMode('phone')}>📱 {t('phone')}</button>
                <button className={`toggle-option ${authMode === 'email' ? 'active' : ''}`} onClick={() => setAuthMode('email')}>📧 {t('email')}</button>
              </div>
              <input
                className="input-field"
                placeholder={authMode === 'phone' ? t('enter_phone') : t('enter_email')}
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                style={{ marginBottom: '16px' }}
              />
              {error && <p style={{ color: '#f87171', fontSize: '0.75rem', marginBottom: '16px' }}>⚠️ {error}</p>}
              <button className="btn btn-primary w-full btn-lg" onClick={checkUser} disabled={loading}>
                {loading ? '...' : t('continue')}
              </button>
            </motion.div>
          )}

          {step === 'login' && (
            <motion.div key="login" variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="glass-card" style={{ padding: '32px' }}>
              <button onClick={() => setStep('identify')} style={{ background: 'none', border: 'none', color: 'var(--neon-purple)', fontSize: '0.75rem', cursor: 'pointer', marginBottom: '16px', padding: 0 }}>← Change {authMode}</button>
              <h2 style={{ marginBottom: '8px' }}>{t('login_welcome')}</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '24px' }}>Welcome back! Enter your password to login to {identifier}</p>

              <input
                type="password"
                className="input-field"
                placeholder={t('password')}
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ marginBottom: '8px' }}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                <button onClick={requestReset} style={{ background: 'none', border: 'none', color: 'var(--neon-blue)', fontSize: '0.7rem', cursor: 'pointer' }}>Forgot Password?</button>
                <button onClick={sendLoginOtp} style={{ background: 'none', border: 'none', color: 'var(--neon-purple)', fontSize: '0.7rem', cursor: 'pointer' }}>Login with OTP</button>
              </div>

              {error && <p style={{ color: '#f87171', fontSize: '0.75rem', marginBottom: '16px' }}>⚠️ {error}</p>}
              <button className="btn btn-primary w-full btn-lg" onClick={handleLogin} disabled={loading}>
                {loading ? '...' : t('sign_in')}
              </button>

              <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Don't have an account? <button onClick={() => setStep('register')} style={{ background: 'none', border: 'none', color: 'var(--neon-blue)', cursor: 'pointer', padding: 0, fontWeight: 600 }}>Sign Up</button>
              </div>
            </motion.div>
          )}

          {step === 'login_otp' && (
            <motion.div key="login" variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="glass-card" style={{ padding: '32px' }}>
              <button onClick={() => setStep('identify')} style={{ background: 'none', border: 'none', color: 'var(--neon-purple)', fontSize: '0.75rem', cursor: 'pointer', marginBottom: '16px', padding: 0 }}>← Change {authMode}</button>
              <h2 style={{ marginBottom: '8px' }}>{t('login_welcome')}</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '24px' }}>Enter the 6-digit code sent to your {authMode === 'phone' ? 'mobile' : 'email'} {identifier}</p>

              <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', justifyContent: 'center' }}>
                {otp.map((d, i) => (
                  <input
                    key={i}
                    ref={el => otpRefs.current[i] = el}
                    className="otp-input"
                    value={d}
                    onChange={e => handleOtpChange(e.target.value, i)}
                    maxLength={1}
                  />
                ))}
              </div>

              {error && <p style={{ color: '#f87171', fontSize: '0.75rem', marginBottom: '16px' }}>⚠️ {error}</p>}
              <button className="btn btn-primary w-full btn-lg" onClick={handleLoginOtp} disabled={loading}>
                {loading ? '...' : 'Verify & Login'}
              </button>

              <button
                onClick={checkUser}
                disabled={loading}
                style={{ background: 'none', border: 'none', color: 'var(--neon-blue)', fontSize: '0.7rem', cursor: 'pointer', marginTop: '20px', width: '100%', textAlign: 'center' }}
              >
                Didn't receive code? Resend
              </button>
            </motion.div>
          )}

          {step === 'register' && (
            <motion.div key="reg" variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="glass-card" style={{ padding: '32px' }}>
              <button onClick={() => setStep('identify')} style={{ background: 'none', border: 'none', color: 'var(--neon-purple)', fontSize: '0.75rem', cursor: 'pointer', marginBottom: '16px', padding: 0 }}>← Change {authMode}</button>
              <h2 style={{ marginBottom: '8px' }}>{t('create_acc')}</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '24px' }}>{t('sign_up_with')} {identifier}</p>
              <input
                className="input-field"
                placeholder={t('full_name')}
                value={name}
                onChange={e => setName(e.target.value)}
                style={{ marginBottom: '16px' }}
              />
              <input
                type="password"
                className="input-field"
                placeholder={t('password')}
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ marginBottom: '24px' }}
              />
              {error && <p style={{ color: '#f87171', fontSize: '0.75rem', marginBottom: '16px' }}>⚠️ {error}</p>}
              <button className="btn btn-primary w-full btn-lg" onClick={handleRegister} disabled={loading}>
                {loading ? '...' : t('sign_up')}
              </button>

              <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Already have an account? <button onClick={() => setStep('login')} style={{ background: 'none', border: 'none', color: 'var(--neon-blue)', cursor: 'pointer', padding: 0, fontWeight: 600 }}>Sign In</button>
              </div>
            </motion.div>
          )}

          {step === 'reset' && (
            <motion.div key="reset" variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="glass-card" style={{ padding: '32px' }}>
              <h2 style={{ marginBottom: '8px' }}>{t('reset_pass')}</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '24px' }}>{t('enter_otp')} {identifier}</p>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', justifyContent: 'center' }}>
                {otp.map((d, i) => (
                  <input
                    key={i}
                    ref={el => otpRefs.current[i] = el}
                    className="otp-input"
                    value={d}
                    onChange={e => handleOtpChange(e.target.value, i)}
                    maxLength={1}
                  />
                ))}
              </div>
              <input
                type="password"
                className="input-field"
                placeholder={t('new_password')}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                style={{ marginBottom: '24px' }}
              />
              {error && <p style={{ color: '#f87171', fontSize: '0.75rem', marginBottom: '16px' }}>⚠️ {error}</p>}
              <button className="btn btn-primary w-full btn-lg" onClick={handleReset} disabled={loading}>
                {loading ? '...' : t('update_pass')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
