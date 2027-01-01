
import type { GeocodingCandidate } from "./geocoding-provider";
import type { OverpassElement } from "./place-provider";
import { normalizeOverpassPlaces } from "./place-provider";

import {
  ProviderError,
  createFetchProviderError,
  getElapsedMs,
  getHostFromUrl,
  isProviderError,
} from "./provider-http";

const OVERPASS_ENDPOINT =
  "https://overpass-api.de/api/interpreter";

const OVERPASS_TIMEOUT_MS = 30_000;

type OverpassResponse = {
  elements: unknown[];
};

type OverpassOptions = {
  endpoint?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

type OverpassDestination = Pick<
  GeocodingCandidate,
  "osmType" | "osmId"
> &
  Partial<
    Pick<
      GeocodingCandidate,
      "name" | "latitude" | "longitude"
    >
  >;

function isValidOsmId(osmId: number | null): boolean {
  return (
    osmId !== null &&
    Number.isSafeInteger(osmId) &&
    osmId > 0
  );
}

function escapeOverpassString(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');
}

function isValidCoordinates(
  latitude: number,
  longitude: number
): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

/**
 * Builds an Overpass query for a destination.
 *
 * Relations:
 * Uses the existing OSM relation-to-area conversion.
 *
 * Nodes and ways:
 * Uses their coordinates to identify enclosing
 * administrative areas through Overpass is_in().
 *
 * Retrieves a broad range of named attractions,
 * including natural, cultural, recreational,
 * historical and religious places.
 */
export function buildOverpassQuery(
  candidate: OverpassDestination
): string {
  if (!isValidOsmId(candidate.osmId)) {
    throw new Error("Invalid OpenStreetMap object ID.");
  }

  const osmType = candidate.osmType;

  let areaResolution: string;

  if (osmType === "R" || osmType === "relation") {
    areaResolution = `
rel(${candidate.osmId});
map_to_area->.searchArea;
`;
  } else if (
    osmType === "N" ||
    osmType === "node" ||
    osmType === "W" ||
    osmType === "way"
  ) {
    if (
      typeof candidate.latitude !== "number" ||
      typeof candidate.longitude !== "number" ||
      !isValidCoordinates(
        candidate.latitude,
        candidate.longitude
      )
    ) {
      throw new Error(
        "Valid destination coordinates are required to resolve its administrative boundary."
      );
    }

    const destinationName = candidate.name?.trim();

    if (!destinationName) {
      throw new Error(
        "A destination name is required to resolve its administrative boundary."
      );
    }

    const escapedName =
      escapeOverpassString(destinationName);

    areaResolution = `
is_in(${candidate.latitude},${candidate.longitude})->.candidateAreas;
area.candidateAreas["boundary"="administrative"]["name"="${escapedName}"]->.searchArea;
`;
  } else {
    throw new Error(
      "This OpenStreetMap destination type is not supported."
    );
  }

  return `
[out:json][timeout:25];

${areaResolution}

(
  // Cultural and popular tourist attractions.
  nwr["name"]["tourism"~"^(museum|attraction|viewpoint|gallery|artwork|theme_park|zoo|aquarium)$"](area.searchArea);

  // Natural attractions.
  nwr["name"]["natural"~"^(beach|waterfall|peak|cave)$"](area.searchArea);

  // Recreational and green spaces.
  nwr["name"]["leisure"~"^(park|garden|nature_reserve)$"](area.searchArea);

  // Historical landmarks and heritage locations.
  nwr["name"]["historic"](area.searchArea);
  nwr["name"]["heritage"](area.searchArea);
  nwr["name"]["heritage:operator"](area.searchArea);

  // Religious places, including temples and other landmarks.
  nwr["name"]["amenity"="place_of_worship"](area.searchArea);
);

out center tags;
`.trim();
}

function isOverpassElement(
  value: unknown
): value is OverpassElement {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const element = value as Record<string, unknown>;

  if (
    element.type !== "node" &&
    element.type !== "way" &&
    element.type !== "relation"
  ) {
    return false;
  }

  if (
    typeof element.id !== "number" ||
    !Number.isSafeInteger(element.id) ||
    element.id <= 0
  ) {
    return false;
  }

  if (
    element.tags !== undefined &&
    (
      typeof element.tags !== "object" ||
      element.tags === null ||
      Array.isArray(element.tags)
    )
  ) {
    return false;
  }

  return true;
}

export async function fetchOverpassElements(
  candidate: OverpassDestination,
  options: OverpassOptions = {}
): Promise<OverpassElement[]> {
  const query = buildOverpassQuery(candidate);

  const endpoint =
    options.endpoint ?? OVERPASS_ENDPOINT;

  const timeoutMs =
    options.timeoutMs ?? OVERPASS_TIMEOUT_MS;

  const fetchImpl =
    options.fetchImpl ?? fetch;

  const controller = new AbortController();
  const startedAt = performance.now();

  const timeout = setTimeout(
    () => controller.abort(),
    timeoutMs
  );

  try {
    let response: Response;

    try {
      response = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
          Accept: "application/json",
          "User-Agent":
            "TripMind/1.0 (local development project)",
        },
        body: new URLSearchParams({
          data: query,
        }).toString(),
        signal: controller.signal,
        cache: "no-store",
      });
    } catch (error) {
      throw createFetchProviderError({
        provider: "overpass",
        url: endpoint,
        startedAt,
        error,
        timeoutMessage:
          "The Overpass API request timed out. Please try again later.",
        networkMessage:
          "Unable to connect to the place discovery service. Please try again later.",
      });
    }

    if (!response.ok) {
      throw new ProviderError({
        provider: "overpass",
        kind: "http",
        host: getHostFromUrl(endpoint),
        elapsedMs: getElapsedMs(startedAt),
        httpStatus: response.status,
        publicMessage:
          `Overpass API request failed with HTTP ${response.status}.`,
      });
    }

    let data: unknown;

    try {
      data = await response.json();
    } catch (error) {
      throw new ProviderError({
        provider: "overpass",
        kind: "invalid_response",
        host: getHostFromUrl(endpoint),
        elapsedMs: getElapsedMs(startedAt),
        detail: "invalid_json",
        publicMessage:
          "Overpass API returned an invalid JSON response.",
        cause: error,
      });
    }

    if (
      typeof data !== "object" ||
      data === null ||
      !Array.isArray(
        (data as Record<string, unknown>).elements
      )
    ) {
      throw new ProviderError({
        provider: "overpass",
        kind: "invalid_response",
        host: getHostFromUrl(endpoint),
        elapsedMs: getElapsedMs(startedAt),
        detail: "unexpected_response_structure",
        publicMessage:
          "Overpass API response has an unexpected structure.",
      });
    }

    const result = data as OverpassResponse;

    return result.elements.filter(isOverpassElement);
  } catch (error) {
    if (isProviderError(error)) {
      throw error;
    }

    throw createFetchProviderError({
      provider: "overpass",
      url: endpoint,
      startedAt,
      error,
      timeoutMessage:
        "The Overpass API request timed out. Please try again later.",
      networkMessage:
        "Unable to process the place discovery request. Please try again later.",
    });
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchDestinationPlaces(
  candidate: GeocodingCandidate,
  options: OverpassOptions = {}
) {
  const elements = await fetchOverpassElements(
    candidate,
    options
  );

  return normalizeOverpassPlaces(
    elements,
    candidate.locationLabel || candidate.name
  );
}
