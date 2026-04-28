// =============================================
// Ryde — Mock Ride Provider Data Layer
// Simulates Uber, Ola, Rapido APIs
// =============================================

const PROVIDER_CONFIG = {
  uber: {
    name: 'Uber',
    logo: '⚫',
    fares: { car: { base: 55, perKm: 16, perMin: 1.8 }, auto: { base: 0, perKm: 0, perMin: 0 }, bike: { base: 0, perKm: 0, perMin: 0 } },
    modes: ['car'],
    surgeRange: [1.0, 1.5],
    etaRange: [3, 12],
    reliability: 0.92,
    avgRating: 4.6,
  },
  ola: {
    name: 'Ola',
    logo: '🟢',
    fares: { car: { base: 45, perKm: 13, perMin: 1.4 }, auto: { base: 25, perKm: 9, perMin: 1.0 }, bike: { base: 20, perKm: 7, perMin: 0.8 } },
    modes: ['car', 'auto', 'bike'],
    surgeRange: [1.0, 1.3],
    etaRange: [4, 15],
    reliability: 0.88,
    avgRating: 4.4,
  },
  rapido: {
    name: 'Rapido',
    logo: '🟡',
    fares: { car: { base: 40, perKm: 12, perMin: 1.2 }, auto: { base: 20, perKm: 8, perMin: 0.9 }, bike: { base: 15, perKm: 6, perMin: 0.7 } },
    modes: ['car', 'auto', 'bike'],
    surgeRange: [1.0, 1.2],
    etaRange: [2, 8],
    reliability: 0.85,
    avgRating: 4.3,
  },
};

const DRIVER_NAMES = [
  'Rajesh Kumar', 'Priya Sharma', 'Arjun Singh', 'Deepa Reddy',
  'Vikram Nair', 'Kavitha Pillai', 'Suresh Patel', 'Meena Thomas',
  'Arun Babu', 'Sunita Devi', 'Mohammed Ali', 'Lakshmi Naidu',
];

const VEHICLE_TYPES = {
  car: ['Maruti Swift', 'Hyundai i20', 'Honda City', 'Toyota Etios', 'Tata Nexon'],
  auto: ['TVS King', 'Bajaj RE', 'Piaggio Ape'],
  bike: ['Honda Activa', 'TVS Jupiter', 'Bajaj Pulsar', 'Royal Enfield Bullet'],
};

function rand(min, max) { return min + Math.random() * (max - min); }
function randInt(min, max) { return Math.floor(rand(min, max + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function generateVehicleNo() {
  const states = ['TN', 'KA', 'MH', 'DL', 'AP', 'TS', 'KL'];
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return `${pick(states)} ${randInt(10, 99)} ${letters[randInt(0, 22)]}${letters[randInt(0, 22)]} ${randInt(1000, 9999)}`;
}

function getTrafficMultiplier() {
  const hour = new Date().getHours();
  if (hour >= 8 && hour <= 10) return rand(1.15, 1.4);
  if (hour >= 17 && hour <= 19) return rand(1.2, 1.5);
  if (hour >= 22 || hour <= 5) return rand(0.9, 1.0);
  return rand(1.0, 1.15);
}

export function buildRideResults(providerId, mode, distance) {
  const config = PROVIDER_CONFIG[providerId];
  if (!config || !config.modes.includes(mode)) return null;

  const fareConfig = config.fares[mode];
  const traffic = getTrafficMultiplier();
  const surge = rand(...config.surgeRange) * traffic;
  const timeMin = (distance / 22) * 60; // ~22 km/h city average
  const baseFare = fareConfig.base + fareConfig.perKm * distance + fareConfig.perMin * timeMin;
  const fare = Math.round(baseFare * surge);
  const eta = Math.max(2, randInt(...config.etaRange));
  const isAvailable = Math.random() < config.reliability;

  if (!isAvailable) return null;

  const vehicleType = pick(VEHICLE_TYPES[mode]);

  return {
    id: `${providerId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    provider: providerId,
    providerName: config.name,
    logo: config.logo,
    mode,
    fare,
    surge: parseFloat(surge.toFixed(2)),
    eta,
    distance: parseFloat(distance.toFixed(2)),
    availability: Math.random() < 0.2 ? 'limited' : 'available',
    driverName: pick(DRIVER_NAMES),
    vehicleNo: generateVehicleNo(),
    vehicleType,
    rating: parseFloat(rand(config.avgRating - 0.3, config.avgRating + 0.4).toFixed(1)),
    otp: randInt(1000, 9999).toString(),
  };
}

export function getAllProviders() { return Object.keys(PROVIDER_CONFIG); }
export { PROVIDER_CONFIG };
