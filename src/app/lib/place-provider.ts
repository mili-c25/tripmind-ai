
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
 * Maps globally relevant OpenStreetMap tags into TripMind
 * categories and default visit durations.
 *
 * The goal is to include both popular attractions and
 * lesser-known places without relying on destination names.
 */
function mapPlaceTags(
  tags: Record<string, string>
): PlaceMapping | null {
  // Museums and cultural attractions
  if (tags.tourism === "museum") {
    return {
      category: "culture",
      visitDurationMinutes: 90,
    };
  }

  if (
    tags.tourism === "gallery" ||
    tags.tourism === "artwork"
  ) {
    return {
      category: "culture",
      visitDurationMinutes: 60,
    };
  }

  // General tourist attractions
  if (
    tags.tourism === "attraction" ||
    tags.tourism === "theme_park" ||
    tags.tourism === "zoo" ||
    tags.tourism === "aquarium"
  ) {
    return {
      category: "sightseeing",
      visitDurationMinutes:
        tags.tourism === "theme_park" ? 180 : 90,
    };
  }

  if (tags.tourism === "viewpoint") {
    return {
      category: "sightseeing",
      visitDurationMinutes: 45,
    };
  }

  // Natural attractions
  if (tags.natural === "beach") {
    return {
      category: "relaxation",
      visitDurationMinutes: 120,
    };
  }

  if (
    tags.natural === "waterfall" ||
    tags.natural === "peak" ||
    tags.natural === "cave"
  ) {
    return {
      category: "sightseeing",
      visitDurationMinutes: 90,
    };
  }

  // Parks, gardens and nature areas
  if (
    tags.leisure === "park" ||
    tags.leisure === "garden"
  ) {
    return {
      category: "relaxation",
      visitDurationMinutes: 60,
    };
  }

  if (tags.leisure === "nature_reserve") {
    return {
      category: "sightseeing",
      visitDurationMinutes: 120,
    };
  }

  // Historical and heritage attractions
  if (
    tags.historic ||
    tags.heritage ||
    tags["heritage:operator"]
  ) {
    return {
      category: "culture",
      visitDurationMinutes: 60,
    };
  }

  // Religious and spiritual attractions.
  // These are included because important temples,
  // churches, mosques and other religious landmarks
  // can be major tourist destinations worldwide.
  if (tags.amenity === "place_of_worship") {
    return {
      category: "culture",
      visitDurationMinutes: 60,
    };
  }

  return null;
}

/**
 * Uses explicit OpenStreetMap fee information.
 *
 * fee=no means the place has no entry fee.
 * Other values remain unknown because the actual price
 * may not be available or reliably interpretable.
 */
function estimatePlaceCost(
  tags: Record<string, string>
): number | null {
  const fee = tags.fee?.trim().toLowerCase();

  if (fee === "no") {
    return 0;
  }

  return null;
}

/**
 * Normalises raw Overpass records into TripMind place candidates.
 *
 * This function does not verify opening hours, real-world status,
 * actual prices, popularity, or the accuracy of source data.
 *
 * Popularity and relevance ranking will be handled separately.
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
      estimatedCostPerPerson: estimatePlaceCost(tags),
    });

    seenIds.add(id);
  }

  return places;
}
