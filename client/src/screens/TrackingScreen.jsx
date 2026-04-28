import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatETA, haversineDistance } from '../utils/helpers';

// Fix for Leaflet default icon issues in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const riderIcon = L.divIcon({
  className: 'custom-div-icon',
  html: "<div style='background-color:var(--neon-blue); width:28px; height:28px; border-radius:50%; border:3px solid #fff; box-shadow:0 0 15px var(--neon-blue); display:flex; align-items:center; justify-content:center; font-size:14px;'>🚗</div>",
  iconSize: [28, 28],
  iconAnchor: [14, 14]
});

const pickupIcon = L.divIcon({
  className: 'custom-div-icon',
  html: "<div style='background-color:var(--neon-green); width:16px; height:16px; border-radius:50%; border:2px solid #fff;'></div>",
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

const destIcon = L.divIcon({
  className: 'custom-div-icon',
  html: "<div style='background-color:var(--neon-purple); width:24px; height:24px; border-radius:4px; border:2px solid #fff; display:flex; align-items:center; justify-content:center; font-size:12px;'>🏁</div>",
  iconSize: [24, 24],
  iconAnchor: [12, 24]
});

function MapController({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }
  }, [bounds, map]);
  return null;
}

export default function TrackingScreen({ onNavigate }) {
  const { primaryRide, pickupCoords, destCoords, showAlert } = useApp();
  const [status, setStatus] = useState('rider_coming'); // rider_coming, rider_arrived, in_ride, completed
  const [riderPos, setRiderPos] = useState(null);
  const [distance, setDistance] = useState(0);
  const [eta, setEta] = useState(0);
  const [pois, setPois] = useState([]);
  const [progress, setProgress] = useState(16);

  useEffect(() => {
    if (!pickupCoords || !destCoords) {
      onNavigate('home');
    }
  }, [pickupCoords, destCoords, onNavigate]);

  // Simulation Logic
  useEffect(() => {
    if (!pickupCoords || !destCoords) return;

    // Initial rider pos
    if (!riderPos) {
      setRiderPos({
        lat: pickupCoords.lat + (Math.random() - 0.5) * 0.01,
        lng: pickupCoords.lng + (Math.random() - 0.5) * 0.01
      });
    }

    let interval;
    if (status === 'rider_coming') {
      interval = setInterval(() => {
        setRiderPos(prev => {
          if (!prev) return prev;
          const dLat = (pickupCoords.lat - prev.lat) * 0.1;
          const dLng = (pickupCoords.lng - prev.lng) * 0.1;
          const dist = haversineDistance(prev.lat, prev.lng, pickupCoords.lat, pickupCoords.lng);
          setDistance(dist);
          setEta(Math.ceil(dist * 2));
          setProgress(Math.min(95, 100 - (dist * 10)));

          if (dist < 0.02) {
            clearInterval(interval);
            setStatus('rider_arrived');
            setProgress(100);
            return pickupCoords;
          }
          return { lat: prev.lat + dLat, lng: prev.lng + dLng };
        });
      }, 2000);
    } else if (status === 'in_ride') {
      interval = setInterval(() => {
        setRiderPos(prev => {
          if (!prev) return prev;
          const dLat = (destCoords.lat - prev.lat) * 0.05;
          const dLng = (destCoords.lng - prev.lng) * 0.05;
          const dist = haversineDistance(prev.lat, prev.lng, destCoords.lat, destCoords.lng);
          setDistance(dist);
          setEta(Math.ceil(dist * 1.5));
          
          const totalDist = haversineDistance(pickupCoords.lat, pickupCoords.lng, destCoords.lat, destCoords.lng);
          setProgress(Math.round(((totalDist - dist) / totalDist) * 100));

          if (dist < 0.02) {
            clearInterval(interval);
            setStatus('completed');
            return destCoords;
          }
          return { lat: prev.lat + dLat, lng: prev.lng + dLng };
        });
      }, 2000);
    }

    return () => clearInterval(interval);
  }, [status, pickupCoords, destCoords]);

  // Automatic transition from rider_arrived to in_ride
  useEffect(() => {
    if (status === 'rider_arrived') {
      const timer = setTimeout(() => {
        setStatus('in_ride');
        showAlert({ type: 'success', message: 'Ride started! Your trip is now in progress.' });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [status, showAlert]);

  if (!pickupCoords || !destCoords) return null;

  const bounds = [
    [pickupCoords.lat, pickupCoords.lng],
    [destCoords.lat, destCoords.lng],
    riderPos ? [riderPos.lat, riderPos.lng] : null
  ].filter(Boolean);

  const otpDigits = (primaryRide?.otp || '----').split('');

  return (
    <div className="page" style={{ padding: '16px', gap: '16px', overflowY: 'auto', paddingBottom: '40px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => onNavigate('home')} className="btn-icon" style={{ background: 'var(--bg-secondary)', borderRadius: '12px' }}>←</button>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Active Ride</h2>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{primaryRide?.provider || 'Ryde'}</p>
          </div>
        </div>
        <div className="pill" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--neon-green)', border: '1px solid var(--neon-green)' }}>
          <span className="dot" style={{ background: 'var(--neon-green)', marginRight: '6px' }} /> LIVE
        </div>
      </div>

      {/* Route Summary Card */}
      <div className="glass-card" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--neon-green)' }} />
            <div style={{ width: 2, height: 24, background: 'var(--border)' }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--neon-purple)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 500, opacity: 0.8 }}>{primaryRide?.pickup?.split(',')[0]}</div>
            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{primaryRide?.destination?.split(',')[0]}</div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>₹{primaryRide?.price}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{primaryRide?.mode}</div>
        </div>
      </div>

      {/* OTP Card */}
      <div className="glass-card" style={{ padding: '20px' }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--neon-blue)', letterSpacing: '1px', marginBottom: '16px' }}>RIDE OTP</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', flex: 1 }}>
            {otpDigits.map((d, i) => (
              <div key={i} style={{ 
                flex: 1, height: '60px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyCenter: 'center', fontSize: '1.6rem', fontWeight: 800,
                border: '1px solid var(--border)'
              }}>{d}</div>
            ))}
          </div>
          <button className="btn-icon" style={{ height: '60px', width: '60px', background: 'rgba(59,130,246,0.1)', color: 'var(--neon-blue)', border: '1px solid rgba(59,130,246,0.2)' }}>📋</button>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '12px' }}>Your driver will enter this OTP to start the ride</p>
      </div>

      {/* Driver Details Card */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ position: 'relative' }}>
            <div style={{ width: 70, height: 70, borderRadius: '20px', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>👤</div>
            <div style={{ position: 'absolute', bottom: -2, right: -2, width: 18, height: 18, borderRadius: '50%', background: 'var(--neon-green)', border: '3px solid var(--bg-secondary)' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{primaryRide?.driverName || 'Manoj Tiwari'}</h3>
            <p style={{ margin: '4px 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>{primaryRide?.vehicleName || 'Maruti Ertiga (White)'}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
              <span style={{ color: '#fbbf24' }}>⭐ {primaryRide?.driverRating || '4.8'}</span>
              <span style={{ color: 'var(--border)' }}>•</span>
              <span style={{ color: 'var(--text-muted)' }}>{primaryRide?.vehicleNo || 'AP 88 YV 2801'}</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button className="btn-icon" style={{ background: 'var(--bg-secondary)' }}>📞</button>
            <button className="btn-icon" style={{ background: 'var(--bg-secondary)' }}>💬</button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>ETA</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{eta} <span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--text-muted)' }}>min</span></div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Progress</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--neon-blue)' }}>{progress}%</div>
          </div>
        </div>

        <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', marginBottom: '24px' }}>
          <motion.div 
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            style={{ height: '100%', background: 'linear-gradient(90deg, var(--neon-blue), var(--neon-purple))' }} 
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
          <TimelineStep label="Booking Confirmed" active={true} />
          <TimelineStep label="Driver Assigned" active={progress > 30} />
          <TimelineStep label="Driver En Route" active={status === 'rider_coming'} />
          <TimelineStep label="Driver Arrived" active={status === 'rider_arrived' || status === 'in_ride'} />
        </div>
      </div>

      {/* Live GPS Tracking Card */}
      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
            <span style={{ color: 'var(--neon-green)' }}>●</span> Live GPS Tracking
          </div>
          <span>⌄</span>
        </div>
        <div style={{ height: '300px', position: 'relative' }}>
          <MapContainer 
            center={[pickupCoords.lat, pickupCoords.lng]} 
            zoom={15} 
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; CARTO'
            />
            <MapController bounds={bounds} />
            <Marker position={[pickupCoords.lat, pickupCoords.lng]} icon={pickupIcon} />
            <Marker position={[destCoords.lat, destCoords.lng]} icon={destIcon} />
            {riderPos && <Marker position={[riderPos.lat, riderPos.lng]} icon={riderIcon} />}
            {status === 'in_ride' && (
              <Polyline positions={[[pickupCoords.lat, pickupCoords.lng], [destCoords.lat, destCoords.lng]]} color="var(--neon-purple)" weight={4} opacity={0.5} dashArray="10, 10" />
            )}
          </MapContainer>

          {/* Map Badges */}
          <div style={{ position: 'absolute', top: 12, left: 12, zIndex: 1000, display: 'flex', gap: '8px' }}>
            <div className="pill" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', fontSize: '0.7rem' }}>● LIVE GPS</div>
            <div className="pill" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', fontSize: '0.7rem' }}>🚕 8 nearby</div>
          </div>

          {/* Map Overlay Stats */}
          <div style={{ position: 'absolute', bottom: 12, left: 12, right: 12, zIndex: 1000 }}>
            <div style={{ 
              background: 'rgba(20,20,35,0.9)', backdropFilter: 'blur(10px)', 
              borderRadius: '16px', padding: '12px', display: 'flex', gap: '1px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>DISTANCE</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 800 }}>{distance.toFixed(1)} km</div>
              </div>
              <div style={{ flex: 1, textAlign: 'center', borderRight: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>ETA</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--neon-green)' }}>{eta} min</div>
              </div>
              <div style={{ flex: 1.5, textAlign: 'center', display: 'flex', alignItems: 'center', justifyCenter: 'center', gap: '6px' }}>
                 <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>STATUS</div>
                 <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--neon-blue)' }}>🏎️ {status.replace('_', ' ')}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Safety Card */}
      <div className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px', border: '1px solid rgba(16,185,129,0.2)' }}>
        <div style={{ fontSize: '1.4rem' }}>🛡️</div>
        <div>
          <div style={{ fontWeight: 700, color: 'var(--neon-green)', fontSize: '0.9rem' }}>Safety Active</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Trip shared • SOS available • Driver verified</div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <button className="btn btn-outline" style={{ flex: 1, borderColor: 'rgba(239,68,68,0.3)', color: '#f87171' }} onClick={() => onNavigate('home')}>✕ Cancel</button>
          {status === 'completed' ? (
            <button 
              className="btn btn-primary" 
              style={{ flex: 2, background: 'var(--neon-green)', color: '#000', boxShadow: '0 8px 24px rgba(16,185,129,0.3)' }}
              onClick={() => onNavigate('home')}
            >
              ✓ Complete
            </button>
          ) : (
            <button 
              className="btn btn-primary" 
              style={{ flex: 2, background: 'var(--bg-secondary)', color: 'var(--text-muted)', cursor: 'default', opacity: 0.7 }}
              disabled
            >
              {status === 'in_ride' ? 'Ride in Progress...' : 'Waiting for Driver...'}
            </button>
          )}
      </div>

    </div>
  );
}

function TimelineStep({ label, active }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '25%' }}>
      <div style={{ 
        width: 14, height: 14, borderRadius: '50%', 
        background: active ? 'var(--neon-blue)' : 'var(--bg-secondary)',
        border: active ? '4px solid rgba(59,130,246,0.3)' : '1px solid var(--border)',
        zIndex: 2
      }} />
      <div style={{ fontSize: '0.6rem', textAlign: 'center', color: active ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: active ? 700 : 400 }}>{label}</div>
    </div>
  );
}
