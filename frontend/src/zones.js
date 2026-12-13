export const ZONE_TYPES = {
  safe: {
    label: "Safe Zone",
    color: "#16a34a",
    icon: "🟢",
    severity: 0,
    message: "You entered a Safe Zone. Stay comfortable and aware.",
  },
  alert: {
    label: "Alert Zone",
    color: "#f59e0b",
    icon: "🟡",
    severity: 1,
    message: "You entered an Alert Zone. Stay cautious and keep your phone handy.",
  },
  risky: {
    label: "Risky Zone",
    color: "#dc2626",
    icon: "🔴",
    severity: 2,
    message: "You entered a RISKY Zone! Avoid staying here alone and consider sharing your location.",
  },
};

// Sample zones (Dhaka). Nijer data diye replace korben. radius = meter
export const ZONES = [
  { id: "z1", name: "Dhaka University Area", type: "safe", lat: 23.7335, lng: 90.3925, radius: 700 },
  { id: "z2", name: "Dhanmondi Lake Side", type: "safe", lat: 23.7461, lng: 90.3742, radius: 600 },
  { id: "z3", name: "Farmgate Crossing", type: "alert", lat: 23.7561, lng: 90.3872, radius: 500 },
  { id: "z4", name: "Mohakhali Bus Terminal", type: "alert", lat: 23.7786, lng: 90.4049, radius: 500 },
  { id: "z5", name: "Kamalapur Railway Area", type: "risky", lat: 23.7329, lng: 90.4263, radius: 500 },
  { id: "z6", name: "Sadarghat Riverside", type: "risky", lat: 23.7080, lng: 90.4075, radius: 450 },
];

const toRad = (d) => (d * Math.PI) / 180;

export function distanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// Overlap hole most severe zone return kore. Kono zone na hole null.
export function findZone(lat, lng, zones = ZONES) {
  let best = null;
  for (const z of zones) {
    if (distanceMeters(lat, lng, z.lat, z.lng) <= z.radius) {
      if (!best || ZONE_TYPES[z.type].severity > ZONE_TYPES[best.type].severity) {
        best = z;
      }
    }
  }
  return best;
}