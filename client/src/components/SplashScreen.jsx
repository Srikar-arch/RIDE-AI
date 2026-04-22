import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 600);
    const t2 = setTimeout(() => setPhase(2), 1400);
    const t3 = setTimeout(() => setPhase(3), 2200);
    const t4 = setTimeout(() => onDone(), 3200);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, [onDone]);

  return (
    <AnimatePresence>
      <motion.div
        className="splash-screen"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Animated grid background */}
        <div className="splash-grid" />

        {/* Floating route lines */}
        <svg
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.15 }}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          {[
            "M 0 200 Q 150 120 300 180 T 600 160",
            "M 0 350 Q 200 280 400 320 T 800 300",
            "M 100 500 Q 300 420 500 460 T 900 440",
          ].map((d, i) => (
            <motion.path
              key={i}
              d={d}
              fill="none"
              stroke="url(#routeGrad)"
              strokeWidth="2"
              strokeDasharray="8 4"
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: -200 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear', delay: i * 0.4 }}
            />
          ))}
        </svg>

        {/* Logo */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={phase >= 0 ? { scale: 1, opacity: 1 } : {}}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
          className="splash-logo animate-pulse-glow"
          style={{ position: 'relative', zIndex: 2 }}
        >
          R
        </motion.div>

        {/* Title */}
        <motion.h1
          className="splash-title"
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          style={{ position: 'relative', zIndex: 2 }}
        >
          RYDE AI
        </motion.h1>

        {/* Tagline */}
        <motion.p
          className="splash-tagline"
          initial={{ opacity: 0, y: 10 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          style={{ position: 'relative', zIndex: 2 }}
        >
          ONE APP. EVERY RIDE.
        </motion.p>

        {/* Loading bar */}
        <motion.div
          className="splash-loader"
          initial={{ opacity: 0 }}
          animate={phase >= 1 ? { opacity: 1 } : {}}
          transition={{ duration: 0.3 }}
        >
          <div className="splash-loader-bar" />
        </motion.div>

        {/* Decorative orbs */}
        {[
          { x: '15%', y: '20%', color: 'rgba(139,92,246,0.3)', size: 120, delay: 0.2 },
          { x: '75%', y: '70%', color: 'rgba(59,130,246,0.25)', size: 160, delay: 0.5 },
          { x: '85%', y: '15%', color: 'rgba(6,182,212,0.2)',  size: 100, delay: 0.8 },
        ].map((orb, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: orb.delay, duration: 1, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              left: orb.x, top: orb.y,
              width: orb.size, height: orb.size,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`,
              filter: 'blur(30px)',
              zIndex: 1,
            }}
          />
        ))}
      </motion.div>
    </AnimatePresence>
  );
}
