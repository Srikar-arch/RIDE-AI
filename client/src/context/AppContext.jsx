import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../translations';

const AppContext = createContext();

export function AppProvider({ children }) {
  // Theme
  const [theme, setTheme] = useState(() => localStorage.getItem('ryde-theme') || 'dark');

  // Auth state
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ryde-user')); } catch { return null; }
  });
  const [authStep, setAuthStep] = useState('phone'); // phone | otp | profile

  // Location
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [pickupCoords, setPickupCoords] = useState(null);
  const [destCoords, setDestCoords] = useState(null);

  // Ride preferences
  const [transportMode, setTransportMode] = useState('car');
  const [priority, setPriority] = useState('cheapest');
  const [rideTime, setRideTime] = useState('now');

  // Comparison results
  const [compareResults, setCompareResults] = useState([]);
  const [comparing, setComparing] = useState(false);

  // Current booking
  const [primaryRide, setPrimaryRide] = useState(null);
  const [backupRide, setBackupRide] = useState(null);
  const [bookingStatus, setBookingStatus] = useState(null); // null | 'booked' | 'tracking' | 'completed'

  // Settings
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState('en');

  // Alerts
  const [activeAlert, setActiveAlert] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ryde-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (user) localStorage.setItem('ryde-user', JSON.stringify(user));
    else localStorage.removeItem('ryde-user');
  }, [user]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const logout = () => {
    setUser(null);
    setPrimaryRide(null);
    setBackupRide(null);
    setBookingStatus(null);
    setCompareResults([]);
  };

  const showAlert = (alert) => {
    setActiveAlert(alert);
    if (alert.autoDismiss) {
      setTimeout(() => setActiveAlert(null), alert.autoDismiss);
    }
  };

  const dismissAlert = () => setActiveAlert(null);

  return (
    <AppContext.Provider value={{
      theme, toggleTheme,
      user, setUser, authStep, setAuthStep,
      pickup, setPickup, destination, setDestination,
      pickupCoords, setPickupCoords, destCoords, setDestCoords,
      transportMode, setTransportMode,
      priority, setPriority,
      rideTime, setRideTime,
      compareResults, setCompareResults,
      comparing, setComparing,
      primaryRide, setPrimaryRide,
      backupRide, setBackupRide,
      bookingStatus, setBookingStatus,
      notifications, setNotifications,
      language, setLanguage,
      activeAlert, showAlert, dismissAlert,
      logout,
      t: (key) => translations[language]?.[key] || translations['en']?.[key] || key
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
