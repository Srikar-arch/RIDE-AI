import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Compare rides from all providers
export async function compareRides({ pickup, destination, mode, priority, distance }) {
  try {
    const res = await API.post('/compare-rides', { pickup, destination, mode, priority, distance });
    return res.data;
  } catch {
    // Fallback to mock if server unavailable
    return mockCompareRides({ mode, priority, distance });
  }
}

// Book ride (primary + backup)
export async function bookRide({ primaryRideId, backupRideId, userId, pickup, destination }) {
  try {
    const res = await API.post('/book-ride', { primaryRideId, backupRideId, userId, pickup, destination });
    return res.data;
  } catch {
    return mockBookRide({ primaryRideId, backupRideId });
  }
}

// Cancel a ride
export async function cancelRide({ bookingId, rideId, type, userId }) {
  try {
    const res = await API.post('/cancel-ride', { bookingId, rideId, type, userId });
    return res.data;
  } catch {
    return { success: true, message: 'Ride cancelled.' };
  }
}

// Activate backup
export async function activateBackup({ bookingId, userId }) {
  try {
    const res = await API.post('/activate-backup', { bookingId, userId });
    return res.data;
  } catch {
    return { success: true, message: 'Backup activated.' };
  }
}

// =============================================
// MOCK DATA ENGINE
// =============================================

const PROVIDERS = [
  { id: 'uber', name: 'Uber', colors: { car: '#1C1C1C', auto: '#1C1C1C', bike: '#1C1C1C' }, logo: '🖤' },
  { id: 'ola', name: 'Ola', colors: { car: '#2ECC71', auto: '#2ECC71', bike: '#2ECC71' }, logo: '🟢' },
  { id: 'rapido', name: 'Rapido', colors: { car: '#F9A825', auto: '#F9A825', bike: '#F9A825' }, logo: '🟡' },
];

const BASE_FARES = {
  car:  { base: 50, perKm: 14, perMin: 1.5 },
  auto: { base: 30, perKm: 10, perMin: 1.2 },
  bike: { base: 20, perKm: 7,  perMin: 0.8 },
};

const SURGE_VARIATIONS = {
  uber:   { min: 1.0, max: 1.4, etaBase: 4 },
  ola:    { min: 1.0, max: 1.2, etaBase: 5 },
  rapido: { min: 1.0, max: 1.1, etaBase: 3 },
};

function calculateFare(mode, distance, providerVariation) {
  const base = BASE_FARES[mode];
  const surge = providerVariation.min + Math.random() * (providerVariation.max - providerVariation.min);
  const timeMin = (distance / 25) * 60; // avg 25 km/h city speed
  const fare = (base.base + base.perKm * distance + base.perMin * timeMin) * surge;
  return { fare: Math.round(fare), surge: parseFloat(surge.toFixed(2)) };
}

function getAvailability() {
  const rand = Math.random();
  if (rand < 0.1) return 'unavailable';
  if (rand < 0.2) return 'limited';
  return 'available';
}

export function mockCompareRides({ mode = 'car', priority = 'cheapest', distance = 5 }) {
  const results = PROVIDERS.map(provider => {
    const variation = SURGE_VARIATIONS[provider.id];
    const { fare, surge } = calculateFare(mode, distance, variation);
    const eta = variation.etaBase + Math.floor(Math.random() * 6);
    const availability = getAvailability();
    const driverName = randomDriverName();
    const vehicleNo = randomVehicleNo();

    return {
      id: `${provider.id}_${Date.now()}_${Math.random().toString(36).slice(2,6)}`,
      provider: provider.id,
      providerName: provider.name,
      logo: provider.logo,
      mode,
      fare,
      surge,
      eta,
      distance: parseFloat(distance.toFixed(2)),
      availability,
      driverName,
      vehicleNo,
      rating: (4.0 + Math.random() * 1.0).toFixed(1),
      otp: Math.floor(1000 + Math.random() * 9000).toString(),
    };
  }).filter(r => r.availability !== 'unavailable');

  // Sort by priority
  results.sort((a, b) =>
    priority === 'cheapest' ? a.fare - b.fare : a.eta - b.eta
  );

  return { rides: results, distance: parseFloat(distance.toFixed(2)) };
}

export function mockBookRide({ primaryRideId, backupRideId }) {
  return {
    success: true,
    bookingId: 'BK' + Math.random().toString(36).slice(2, 8).toUpperCase(),
    primaryRideId,
    backupRideId,
    message: 'Both rides booked! Primary and Backup confirmed.',
  };
}

function randomDriverName() {
  const names = ['Rajesh K.', 'Priya M.', 'Arjun S.', 'Deepa R.', 'Vikram N.', 'Kavitha L.', 'Suresh P.', 'Meena T.'];
  return names[Math.floor(Math.random() * names.length)];
}

function randomVehicleNo() {
  const states = ['TN', 'KA', 'MH', 'DL', 'AP'];
  const state = states[Math.floor(Math.random() * states.length)];
  const num = Math.floor(1000 + Math.random() * 8999);
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const l1 = letters[Math.floor(Math.random() * letters.length)];
  const l2 = letters[Math.floor(Math.random() * letters.length)];
  return `${state} ${Math.floor(10+Math.random()*89)} ${l1}${l2} ${num}`;
}
