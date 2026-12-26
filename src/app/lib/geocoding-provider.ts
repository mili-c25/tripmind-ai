
import {
  ProviderError,
  createFetchProviderError,
  getElapsedMs,
  getHostFromUrl,
} from "./provider-http";

export type DestinationType =
  | "state"
  | "region"
  | "city"
  | "town"
  | "village"
  | "municipality"
  | "borough"
  | "suburb"
  | "hamlet";

export type GeocodingCandidate = {
  name: string;
  destinationType: DestinationType;

  city: string | null;
  district: string | null;
  county: string | null;
  locality: string | null;
  state: string | null;
  country: string | null;
  countryCode: string | null;

  // Human-readable geographic context for the selection UI.
  locationLabel: string;

  latitude: number;
  longitude: number;

  osmType: string | null;
  osmId: number | null;
  osmKey: string | null;
  osmValue: string | null;
  photonType: string | null;
  adminLevel: string | null;
};

export type GeocodingResult =
  | {
      status: "resolved";
      candidate: GeocodingCandidate;
    }
  | {
      status: "ambiguous";
      candidates: GeocodingCandidate[];
    }
  | {
      status: "not_found";
      candidates: [];
    };

type PhotonFeature = {
  type?: string;
  geometry?: {
    type?: string;
    coordinates?: number[];
  };
  properties?: {
    name?: string;
    city?: string;
    district?: string;
    county?: string;
    locality?: string;
    state?: string;
    country?: string;
    countrycode?: string;
    osm_type?: string;
    osm_id?: number;
    osm_key?: string;
    osm_value?: string;
    type?: string;
    extra?: {
      admin_level?: string | number;
    };
  };
};

type PhotonResponse = {
  type?: string;
  features?: PhotonFeature[];
};

const PHOTON_ENDPOINT = "https://photon.komoot.io/api/";

const PHOTON_TIMEOUT_MS = 10_000;

export type GeocodingOptions = {
  // Overrides the Photon search endpoint (for tests or a self-hosted instance).
  endpoint?: string;
  timeoutMs?: number;
  // Allows tests to run without real network requests.
  fetchImpl?: typeof fetch;
};

const SUPPORTED_DESTINATION_TYPES = new Set<DestinationType>([
  "state",
  "region",
  "city",
  "town",
  "village",
  "municipality",
  "borough",
  "suburb",
  "hamlet",
]);

// Lower numbers appear earlier in the selection list.
// Ranking never automatically selects a candidate.
const DESTINATION_TYPE_PRIORITY: Record<DestinationType, number> = {
  state: 1,
  city: 2,
  town: 3,
  municipality: 4,
  region: 5,
  village: 6,
  borough: 7,
  suburb: 8,
  hamlet: 9,
};

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function buildLocationLabel(
  candidate: Omit<GeocodingCandidate, "locationLabel">
): string {
  const locations = [
    candidate.city,
    candidate.district,
    candidate.county,
    candidate.locality,
    candidate.state,
    candidate.country,
  ];

  const uniqueLocations: string[] = [];

  for (const location of locations) {
    if (!location) {
      continue;
    }

    const normalized = normalizeText(location);

    // Do not repeat the destination name in its own context.
    if (normalized === normalizeText(candidate.name)) {
      continue;
    }

    const alreadyIncluded = uniqueLocations.some(
      (existing) => normalizeText(existing) === normalized
    );

    if (!alreadyIncluded) {
      uniqueLocations.push(location);
    }
  }

  return uniqueLocations.length > 0
    ? uniqueLocations.join(", ")
    : "Geographic details unavailable";
}

function normalizePhotonFeature(
  feature: PhotonFeature
): GeocodingCandidate | null {
  const properties = feature.properties;
  const coordinates = feature.geometry?.coordinates;

  if (
    !properties ||
    typeof properties.name !== "string" ||
    !Array.isArray(coordinates) ||
    coordinates.length < 2
  ) {
    return null;
  }

  // Photon coordinates use [longitude, latitude].
  const longitude = coordinates[0];
  const latitude = coordinates[1];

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
    return null;
  }

  const name = properties.name.trim();

  if (!name) {
    return null;
  }

  const osmValue = properties.osm_value;

  if (
    !osmValue ||
    !SUPPORTED_DESTINATION_TYPES.has(
      osmValue as DestinationType
    ) ||
    properties.osm_key !== "place"
  ) {
    return null;
  }

  const candidateWithoutLabel = {
    name,
    destinationType: osmValue as DestinationType,

    city: properties.city?.trim() || null,
    district: properties.district?.trim() || null,
    county: properties.county?.trim() || null,
    locality: properties.locality?.trim() || null,
    state: properties.state?.trim() || null,
    country: properties.country?.trim() || null,
    countryCode: properties.countrycode?.trim() || null,

    latitude,
    longitude,

    osmType: properties.osm_type ?? null,
    osmId:
      typeof properties.osm_id === "number"
        ? properties.osm_id
        : null,
    osmKey: properties.osm_key ?? null,
    osmValue,
    photonType: properties.type ?? null,
    adminLevel:
      properties.extra?.admin_level !== undefined
        ? String(properties.extra.admin_level)
        : null,
  };

  return {
    ...candidateWithoutLabel,
    locationLabel: buildLocationLabel(candidateWithoutLabel),
  };
}

function matchesLocationQualifiers(
  candidate: GeocodingCandidate,
  qualifiers: string[]
): boolean {
  const candidateLocations = [
    candidate.city,
    candidate.district,
    candidate.county,
    candidate.locality,
    candidate.state,
    candidate.country,
  ]
    .filter((value): value is string => value !== null)
    .map(normalizeText);

  return qualifiers.every((qualifier) =>
    candidateLocations.includes(normalizeText(qualifier))
  );
}

function compareCandidates(
  first: GeocodingCandidate,
  second: GeocodingCandidate
): number {
  const priorityDifference =
    DESTINATION_TYPE_PRIORITY[first.destinationType] -
    DESTINATION_TYPE_PRIORITY[second.destinationType];

  if (priorityDifference !== 0) {
    return priorityDifference;
  }

  return first.locationLabel.localeCompare(
    second.locationLabel
  );
}

function removeDuplicateCandidates(
  candidates: GeocodingCandidate[]
): GeocodingCandidate[] {
  const uniqueCandidates = new Map<string, GeocodingCandidate>();

  for (const candidate of candidates) {
    const key =
      candidate.osmType && candidate.osmId !== null
        ? `${candidate.osmType}/${candidate.osmId}`
        : [
            candidate.name,
            candidate.destinationType,
            candidate.latitude,
            candidate.longitude,
          ].join("/");

    if (!uniqueCandidates.has(key)) {
      uniqueCandidates.set(key, candidate);
    }
  }

  return Array.from(uniqueCandidates.values());
}

/**
 * Searches Photon and resolves only a unique exact
 * supported destination match.
 *
 * Multiple genuine destinations are returned in ranked order.
 *
 * Provider failures (network, timeout, HTTP error, unusable response)
 * are thrown as ProviderError with the original error kept as `cause`.
 * They are never converted into a "not_found" result.
 */
export async function geocodeDestination(
  destination: string,
  options: GeocodingOptions = {}
): Promise<GeocodingResult> {
  const query = destination.trim();

  if (!query) {
    throw new Error("Destination cannot be empty.");
  }

  const queryParts = query
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  const destinationName = queryParts[0];
  const qualifiers = queryParts.slice(1);

  const url = new URL(options.endpoint ?? PHOTON_ENDPOINT);

  url.searchParams.set("q", query);
  url.searchParams.set("limit", "10");
  url.searchParams.set("lang", "en");

  const timeoutMs = options.timeoutMs ?? PHOTON_TIMEOUT_MS;

  // Resolved at call time, so a replaced globalThis.fetch is respected.
  const fetchImpl = options.fetchImpl ?? fetch;

  const host = getHostFromUrl(url);
  const startedAt = performance.now();

  const timeoutMessage =
    "Destination search timed out. Please try again.";

  const networkMessage =
    "Unable to connect to the destination search service.";

  let response: Response;

  try {
    response = await fetchImpl(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    throw createFetchProviderError({
      provider: "photon",
      url,
      startedAt,
      error,
      timeoutMessage,
      networkMessage,
    });
  }

  if (!response.ok) {
    // An HTTP failure stays an HTTP failure (kind "http") so that
    // 401/403/404/429/5xx remain distinguishable in diagnostics.
    throw new ProviderError({
      provider: "photon",
      kind: "http",
      host,
      elapsedMs: getElapsedMs(startedAt),
      httpStatus: response.status,
      publicMessage: `Destination search failed with status ${response.status}.`,
    });
  }

  let data: PhotonResponse | null;

  try {
    data = (await response.json()) as PhotonResponse | null;
  } catch (error) {
    // A SyntaxError means the body was not valid JSON. Anything else
    // (timeout or connection dropped while reading) is a transport failure.
    if (error instanceof SyntaxError) {
      throw new ProviderError({
        provider: "photon",
        kind: "invalid_response",
        host,
        elapsedMs: getElapsedMs(startedAt),
        detail: "invalid_json",
        publicMessage:
          "Destination search returned an invalid response.",
        cause: error,
      });
    }

    throw createFetchProviderError({
      provider: "photon",
      url,
      startedAt,
      error,
      timeoutMessage,
      networkMessage,
    });
  }

  if (
    typeof data !== "object" ||
    data === null ||
    !Array.isArray(data.features)
  ) {
    throw new ProviderError({
      provider: "photon",
      kind: "invalid_response",
      host,
      elapsedMs: getElapsedMs(startedAt),
      detail: "missing_features",
      publicMessage:
        "Destination search returned an unexpected response format.",
    });
  }

  const candidates = data.features
    .map(normalizePhotonFeature)
    .filter(
      (candidate): candidate is GeocodingCandidate =>
        candidate !== null
    );

  const exactMatches = candidates.filter(
    (candidate) =>
      normalizeText(candidate.name) ===
      normalizeText(destinationName)
  );

  if (exactMatches.length === 0) {
    return {
      status: "not_found",
      candidates: [],
    };
  }

  const qualifiedMatches =
    qualifiers.length > 0
      ? exactMatches.filter((candidate) =>
          matchesLocationQualifiers(candidate, qualifiers)
        )
      : exactMatches;

  if (qualifiedMatches.length === 0) {
    return {
      status: "not_found",
      candidates: [],
    };
  }

  const uniqueMatches = removeDuplicateCandidates(
    qualifiedMatches
  ).sort(compareCandidates);

  if (uniqueMatches.length === 1) {
    return {
      status: "resolved",
      candidate: uniqueMatches[0],
    };
  }

  return {
    status: "ambiguous",
    candidates: uniqueMatches,
  };
}
