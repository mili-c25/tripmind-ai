
import type { PlaceCandidate } from "./itinerary-engine";

export type OverpassElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags?: Record<string, string>;
};

type PlaceMapping = {
  category: PlaceCandidate["category"];
  visitDurationMinutes: number;
};

/**
 * Converts supported OpenStreetMap tags into TripMind categories
 * and transparent default visit durations.
 */
function mapPlaceTags(
  tags: Record<string, string>
): PlaceMapping | null {
  if (tags.tourism === "museum") {
    return {
      category: "culture",
      visitDurationMinutes: 90,
    };
  }

  if (tags.tourism === "attraction") {
    return {
      category: "sightseeing",
      visitDurationMinutes: 90,
    };
  }

  if (tags.tourism === "viewpoint") {
    return {
      category: "sightseeing",
      visitDurationMinutes: 45,
    };
  }

  if (tags.natural === "beach") {
    return {
      category: "relaxation",
      visitDurationMinutes: 120,
    };
  }

  if (tags.leisure === "park") {
    return {
      category: "relaxation",
      visitDurationMinutes: 60,
    };
  }

  if (tags.historic) {
    return {
      category: "culture",
      visitDurationMinutes: 60,
    };
  }

  // Ordinary places of worship are excluded in this first version.
  return null;
}

/**
 * Normalises raw Overpass records into TripMind place candidates.
 *
 * This function does not verify opening hours, real-world status,
 * prices, or the accuracy of the source data.
 */
export function normalizeOverpassPlaces(
  elements: OverpassElement[],
  destination: string
): PlaceCandidate[] {
  const cleanDestination = destination.trim();

  if (!cleanDestination) {
    throw new Error("Destination is required.");
  }

  const places: PlaceCandidate[] = [];
  const seenIds = new Set<string>();

  for (const element of elements) {
    const tags = element.tags;

    if (!tags || typeof tags.name !== "string") {
      continue;
    }

    const name = tags.name.trim();

    if (!name) {
      continue;
    }

    const id = `${element.type}/${element.id}`;

    if (seenIds.has(id)) {
      continue;
    }

    const mapping = mapPlaceTags(tags);

    if (!mapping) {
      continue;
    }

    // Nodes contain direct coordinates.
    // Ways and relations generally use their returned center.
    const latitude =
      element.type === "node"
        ? element.lat
        : element.center?.lat;

    const longitude =
      element.type === "node"
        ? element.lon
        : element.center?.lon;

    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      continue;
    }

    places.push({
      id,
      name,
      category: mapping.category,
      location: cleanDestination,
      latitude,
      longitude,
      estimatedVisitDurationMinutes:
        mapping.visitDurationMinutes,
      estimatedCostPerPerson: null,
    });

    seenIds.add(id);
  }

  return places;
}
