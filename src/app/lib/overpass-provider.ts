
import type { GeocodingCandidate } from "./geocoding-provider";
import type { OverpassElement } from "./place-provider";
import { normalizeOverpassPlaces } from "./place-provider";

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

  const timeout = setTimeout(
    () => controller.abort(),
    timeoutMs
  );

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        data: query,
      }).toString(),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(
        `Overpass API request failed with HTTP ${response.status}.`
      );
    }

    let data: unknown;

    try {
      data = await response.json();
    } catch {
      throw new Error(
        "Overpass API returned an invalid JSON response."
      );
    }

    if (
      typeof data !== "object" ||
      data === null ||
      !Array.isArray(
        (data as Record<string, unknown>).elements
      )
    ) {
      throw new Error(
        "Overpass API response has an unexpected structure."
      );
    }

    const result = data as OverpassResponse;

    return result.elements.filter(isOverpassElement);
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "AbortError"
    ) {
      throw new Error(
        "The Overpass API request timed out. Please try again later."
      );
    }

    throw error;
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
