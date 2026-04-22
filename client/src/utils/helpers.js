// Haversine formula — distance in km between two lat/lng points
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = degToRad(lat2 - lat1);
  const dLon = degToRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(degToRad(lat1)) * Math.cos(degToRad(lat2)) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function degToRad(deg) { return deg * (Math.PI / 180); }

// Generate a short unique ID
export function generateId(prefix = '') {
  return prefix + Math.random().toString(36).slice(2, 9).toUpperCase();
}

// Format currency (INR)
export function formatCurrency(amount) {
  return `₹${Math.round(amount)}`;
}

// Format ETA in minutes
export function formatETA(minutes) {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return `${h}h ${m}m`;
}

// Get current position via Geolocation API
export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      err => reject(err),
      { timeout: 8000, enableHighAccuracy: true }
    );
  });
}

// Reverse geocode using Nominatim (free, no API key)
export async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    const addr = data.address;
    const parts = [addr.road, addr.suburb, addr.city_district, addr.city].filter(Boolean);
    return parts.slice(0, 2).join(', ') || data.display_name.split(',').slice(0, 2).join(',');
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

// Forward geocode (search)
export async function forwardGeocode(query) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&countrycodes=in`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    return data.map(item => ({
      display: item.display_name.split(',').slice(0, 3).join(','),
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    }));
  } catch {
    return [];
  }
}

// Generate a mock OTP
export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Simulate traffic surge multiplier
export function getTrafficSurge() {
  const hour = new Date().getHours();
  if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19)) {
    return 1.2 + Math.random() * 0.3; // peak hours
  }
  return 1.0 + Math.random() * 0.1;
}
