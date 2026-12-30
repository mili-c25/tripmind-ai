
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

export function buildOverpassQuery(
  candidate: Pick<GeocodingCandidate, "osmType" | "osmId">
): string {
  if (
    candidate.osmType !== "R" &&
    candidate.osmType !== "relation"
  ) {
    throw new Error(
      "This destination's OpenStreetMap object is not a supported relation."
    );
  }

  if (
    candidate.osmId === null ||
    !Number.isSafeInteger(candidate.osmId) ||
    candidate.osmId <= 0
  ) {
    throw new Error("Invalid OpenStreetMap relation ID.");
  }

  return `
[out:json][timeout:25];

rel(${candidate.osmId});
map_to_area->.searchArea;

(
  nwr["name"]["tourism"~"^(museum|attraction|viewpoint)$"](area.searchArea);
  nwr["name"]["natural"="beach"](area.searchArea);
  nwr["name"]["leisure"="park"](area.searchArea);
  nwr["name"]["historic"](area.searchArea);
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
  candidate: Pick<GeocodingCandidate, "osmType" | "osmId">,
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
