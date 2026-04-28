import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import {
  getCurrentPosition,
  reverseGeocode,
  forwardGeocode,
  haversineDistance,
  formatCurrency,
  formatETA,
} from '../utils/helpers';
import { compareRides } from '../services/api';

const TRANSPORT_MODES = [
  { id: 'car',  icon: '🚗', label: 'Car'  },
  { id: 'auto', icon: '🛺', label: 'Auto' },
  { id: 'bike', icon: '🏍️', label: 'Bike' },
];

export default function HomeScreen({ onNavigate }) {
  const {
    pickup, setPickup, destination, setDestination,
    pickupCoords, setPickupCoords, destCoords, setDestCoords,
    transportMode, setTransportMode,
    priority, setPriority,
    rideTime, setRideTime,
    setCompareResults, comparing, setComparing,
    user, showAlert, t
  } = useApp();

  const [gpsLoading, setGpsLoading] = useState(false);
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [destSuggestions, setDestSuggestions] = useState([]);
  const [showPickupDropdown, setShowPickupDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [distance, setDistance] = useState(null);

  // Refs to input wrappers so we can position the fixed dropdown
  const pickupWrapperRef = useRef(null);
  const destWrapperRef = useRef(null);
  const [pickupRect, setPickupRect] = useState(null);
  const [destRect, setDestRect] = useState(null);

  const pickupDebounce = useRef(null);
  const destDebounce = useRef(null);

  // Auto-detect GPS location on mount
  useEffect(() => {
    if (!pickup) detectGPS();
  }, []);

  // Calculate distance when both coords set
  useEffect(() => {
    if (pickupCoords && destCoords) {
      const d = haversineDistance(pickupCoords.lat, pickupCoords.lng, destCoords.lat, destCoords.lng);
      setDistance(d);
    }
  }, [pickupCoords, destCoords]);

  const detectGPS = async () => {
    setGpsLoading(true);
    try {
      const coords = await getCurrentPosition();
      setPickupCoords(coords);
      const addr = await reverseGeocode(coords.lat, coords.lng);
      setPickup(addr);
    } catch {
      setPickup('');
      showAlert({ type: 'warning', message: 'Could not detect GPS. Please enter manually.', autoDismiss: 3000 });
    }
    setGpsLoading(false);
  };

  const handlePickupChange = (val) => {
    setPickup(val);
    clearTimeout(pickupDebounce.current);
    if (val.length > 2) {
      pickupDebounce.current = setTimeout(async () => {
        const sug = await forwardGeocode(val);
        setPickupSuggestions(sug);
        if (pickupWrapperRef.current) setPickupRect(pickupWrapperRef.current.getBoundingClientRect());
        setShowPickupDropdown(true);
      }, 400);
    } else {
      setPickupSuggestions([]);
      setShowPickupDropdown(false);
    }
  };

  const handleDestChange = (val) => {
    setDestination(val);
    clearTimeout(destDebounce.current);
    if (val.length > 2) {
      destDebounce.current = setTimeout(async () => {
        const sug = await forwardGeocode(val);
        setDestSuggestions(sug);
        if (destWrapperRef.current) setDestRect(destWrapperRef.current.getBoundingClientRect());
        setShowDestDropdown(true);
      }, 400);
    } else {
      setDestSuggestions([]);
      setShowDestDropdown(false);
    }
  };

  const selectPickup = (item) => {
    setPickup(item.display);
    setPickupCoords({ lat: item.lat, lng: item.lng });
    setShowPickupDropdown(false);
    setPickupSuggestions([]);
  };

  const selectDest = (item) => {
    setDestination(item.display);
    setDestCoords({ lat: item.lat, lng: item.lng });
    setShowDestDropdown(false);
    setDestSuggestions([]);
  };

  const handleCompare = async () => {
    if (!pickup.trim() || !destination.trim()) {
      showAlert({ type: 'error', message: 'Please enter both pickup and destination.', autoDismiss: 3000 });
      return;
    }

    // Use approximate distance if coords not resolved
    const dist = distance || (5 + Math.random() * 10);

    setComparing(true);
    try {
      const data = await compareRides({
        pickup, destination, mode: transportMode, priority, distance: dist,
      });
      setCompareResults(data.rides || []);
      onNavigate('results');
    } catch (err) {
      showAlert({ type: 'error', message: 'Failed to fetch rides. Please retry.', autoDismiss: 3000 });
    }
    setComparing(false);
  };

  return (
    <div className="page" style={{ paddingTop: 0 }}>
      <div className="page-content">
        {/* Location Card */}
        <motion.div
          className="glass-card"
          style={{ padding: 20 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="section-label" style={{ marginBottom: 16 }}>🗺️ {t('dest_loc')}</div>

          {/* Pickup */}
          <div ref={pickupWrapperRef} style={{ position: 'relative', marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div className="section-label" style={{ margin: 0 }}>📍 {t('pickup_loc')}</div>
              <button 
                onClick={detectGPS} 
                disabled={gpsLoading}
                style={{ 
                  background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', 
                  color: 'var(--neon-green)', padding: '4px 12px', borderRadius: 'var(--radius-full)',
                  fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6
                }}
              >
                {gpsLoading ? '⏳ Detecting...' : '🎯 Use My Current Location'}
              </button>
            </div>
            <div className="input-group">
              <span className="input-icon" style={{ color: 'var(--neon-green)' }}>📍</span>
              <input
                className="input-field"
                type="text"
                placeholder={t('pickup_loc')}
                value={pickup}
                onChange={e => handlePickupChange(e.target.value)}
                onFocus={() => {
                  if (pickup.length > 2) {
                    if (pickupWrapperRef.current) setPickupRect(pickupWrapperRef.current.getBoundingClientRect());
                    setShowPickupDropdown(true);
                  }
                }}
                onBlur={() => setTimeout(() => setShowPickupDropdown(false), 250)}
              />
            </div>
          </div>

          {/* Connector line */}
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
            <div style={{ width:1, height:20, background:'linear-gradient(to bottom, var(--neon-green), var(--neon-purple))', marginLeft:30 }} />
          </div>

          {/* Destination */}
          <div ref={destWrapperRef} style={{ position: 'relative' }}>
            <div className="input-group">
              <span className="input-icon" style={{ color: 'var(--neon-purple)' }}>🏁</span>
              <input
                className="input-field"
                type="text"
                placeholder={t('dest_loc')}
                value={destination}
                onChange={e => handleDestChange(e.target.value)}
                onFocus={() => {
                  if (destination.length > 2) {
                    if (destWrapperRef.current) setDestRect(destWrapperRef.current.getBoundingClientRect());
                    setShowDestDropdown(true);
                  }
                }}
                onBlur={() => setTimeout(() => setShowDestDropdown(false), 250)}
              />
            </div>
          </div>

          {/* Distance badge */}
          {distance && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ marginTop:12, display:'flex', gap:8 }}
            >
              <span className="pill">📏 {distance.toFixed(1)} km</span>
              <span className="pill">⏱️ ~{Math.round(distance / 25 * 60)} min</span>
            </motion.div>
          )}
        </motion.div>

        {/* Ride Time */}
        <motion.div
          className="glass-card"
          style={{ padding: 20 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <div className="section-label" style={{ marginBottom: 14 }}>🕐 Travel Time</div>
          <div className="toggle-switch">
            {['now', 'schedule'].map(v => (
              <button
                key={v}
                className={`toggle-option ${rideTime === v ? 'active' : ''}`}
                onClick={() => setRideTime(v)}
              >
                {v === 'now' ? '🚀 Ride Now' : '📅 Schedule'}
              </button>
            ))}
          </div>
          {rideTime === 'schedule' && (
            <input
              type="datetime-local"
              className="input-field"
              style={{ marginTop:12, paddingLeft:20 }}
              min={new Date().toISOString().slice(0,16)}
            />
          )}
        </motion.div>

        {/* Transport Mode */}
        <motion.div
          className="glass-card"
          style={{ padding: 20 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="section-label" style={{ marginBottom: 14 }}>🚦 Vehicle Type</div>
          <div className="mode-cards">
            {TRANSPORT_MODES.map(mode => (
              <button
                key={mode.id}
                className={`mode-card ${transportMode === mode.id ? 'active' : ''}`}
                onClick={() => setTransportMode(mode.id)}
              >
                <span className="mode-icon">{mode.icon}</span>
                <span className="mode-label">{mode.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Priority */}
        <motion.div
          className="glass-card"
          style={{ padding: 20 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <div className="section-label" style={{ marginBottom: 14 }}>🎯 Priority</div>
          <div className="toggle-switch">
            <button
              className={`toggle-option ${priority === 'cheapest' ? 'active' : ''}`}
              onClick={() => setPriority('cheapest')}
            >
              💰 Cheapest
            </button>
            <button
              className={`toggle-option ${priority === 'fastest' ? 'active' : ''}`}
              onClick={() => setPriority('fastest')}
            >
              ⚡ Fastest
            </button>
          </div>
        </motion.div>

        {/* Compare Button */}
        <motion.button
          className="btn btn-primary w-full btn-lg"
          onClick={handleCompare}
          disabled={comparing}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          whileTap={{ scale: 0.96 }}
          style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: 0.5 }}
        >
          {comparing ? (
            <>⏳ Comparing Rides...</>
          ) : (
            <>🤖 {t('find_rides')}</>
          )}
        </motion.button>

        {/* Quick access chips */}
        <div>
          <div className="section-label" style={{ marginBottom:12 }}>⚡ Popular Destinations</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {POPULAR_PLACES.map(place => (
              <button
                key={place}
                className="pill"
                style={{ cursor:'pointer', padding:'8px 16px', fontSize:'0.8rem' }}
                onClick={() => handleDestChange(place)}
              >
                {place}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Portaled dropdowns — rendered in document.body, no stacking context issues */}
      {showPickupDropdown && pickupSuggestions.length > 0 && pickupRect &&
        createPortal(
          <SuggestionDropdown items={pickupSuggestions} onSelect={selectPickup} anchorRect={pickupRect} />,
          document.body
        )
      }
        {showDestDropdown && destSuggestions.length > 0 && destRect &&
          createPortal(
            <SuggestionDropdown items={destSuggestions} onSelect={selectDest} anchorRect={destRect} />,
            document.body
          )
        }
    </div>
  );
}

// Fixed-position dropdown — renders above ALL stacking contexts
function SuggestionDropdown({ items, onSelect, anchorRect }) {
  if (!anchorRect) return null;

  return (
    <div style={{
      position: 'fixed',
      top: anchorRect.bottom + 8,
      left: anchorRect.left,
      width: anchorRect.width,
      background: 'rgba(15, 15, 35, 0.95)',
      backdropFilter: 'blur(24px)',
      border: '1px solid rgba(139, 92, 246, 0.3)',
      borderRadius: '20px',
      overflow: 'hidden',
      zIndex: 9999,
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 20px rgba(139, 92, 246, 0.1)',
      animation: 'dropdownIn 0.2s ease-out forwards'
    }}>
      <style>{`
        @keyframes dropdownIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div style={{ padding: '12px 16px', fontSize: '0.7rem', color: 'var(--text-muted)', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.02)' }}>
        🔍 SUGGESTED LOCATIONS
      </div>
      {items.map((item, i) => (
        <button
          key={i}
          onMouseDown={e => { e.preventDefault(); onSelect(item); }}
          style={{
            width: '100%',
            textAlign: 'left',
            padding: '14px 18px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            transition: 'all 0.2s',
            borderBottom: i < items.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)';
            e.currentTarget.style.paddingLeft = '22px';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'none';
            e.currentTarget.style.paddingLeft = '18px';
          }}
        >
          <div style={{ 
            width: 32, height: 32, borderRadius: '10px', background: 'rgba(139,92,246,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem'
          }}>
            📍
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.display.split(',')[0]}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.display.split(',').slice(1).join(',')}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

const POPULAR_PLACES = [
  'Airport', 'Railway Station', 'Hospital', 'City Mall', 'Tech Park',
];
