import { geo } from "./places";

// Placeholder ₹ per km per person. Compare with real train, bus and flight fares.
const PER_KM = { budget: 1.5, standard: 3, premium: 8 };

export async function estimateFare(
  from: string,
  to: { latitude?: number | null; longitude?: number | null },
  level: keyof typeof PER_KM,
  travellers: number
) {
  const [a] = await geo("/v1/geocode/search", { text: from, type: "city", limit: "1" });
  if (!a || to.latitude == null || to.longitude == null) return 0;

  const km = Math.hypot(a.lat - to.latitude,
    (a.lon - to.longitude) * Math.cos((a.lat * Math.PI) / 180)) * 111 * 1.3;

  return Math.round(km * 2 * PER_KM[level] * travellers); // round trip
}