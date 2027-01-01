import { getPlaces } from "./places";
import type { PlaceCandidate } from "./itinerary-engine";

export async function fetchVerifiedPlaces(
  location: string,
  mustSee: string[]
): Promise<PlaceCandidate[]> {
  const places = await getPlaces(location, mustSee);

  return places.map((p, i) => ({
    id: `place-${i}`,
    name: p.name,
    category: /beach/i.test(p.name) ? "relaxation" : "culture",
    location,
    latitude: p.lat,
    longitude: p.lon,
    estimatedVisitDurationMinutes: p.mustSee ? 120 : 60,
    estimatedCostPerPerson: null,
  }));
}