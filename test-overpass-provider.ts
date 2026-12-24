
import assert from "node:assert/strict";

import {
  buildOverpassQuery,
  fetchOverpassElements,
  fetchDestinationPlaces,
} from "./src/app/lib/overpass-provider";

import type { GeocodingCandidate } from "./src/app/lib/geocoding-provider";

const candidate: GeocodingCandidate = {
  name: "Goa",
  destinationType: "state",

  city: null,
  district: null,
  county: null,
  locality: null,
  state: null,
  country: "India",
  countryCode: "in",

  locationLabel: "Goa, India",

  latitude: 15.3004543,
  longitude: 74.0855134,

  osmType: "R",
  osmId: 11251493,
  osmKey: "place",
  osmValue: "state",
  photonType: "relation",
  adminLevel: "4",
};

const mockElements = [
  {
    type: "node",
    id: 101,
    lat: 15.2993,
    lon: 74.124,
    tags: {
      name: "Example Museum",
      tourism: "museum",
    },
  },
  {
    type: "way",
    id: 202,
    center: {
      lat: 15.31,
      lon: 74.08,
    },
    tags: {
      name: "Example Beach",
      natural: "beach",
    },
  },
];

function createMockFetch(
  response: Response
): typeof fetch {
  return async () => response;
}

async function runTests() {
  // Test 1: Query generation
  const query = buildOverpassQuery(candidate);

  assert.ok(query.includes("rel(11251493)"));
  assert.ok(query.includes("map_to_area"));
  assert.ok(query.includes('tourism'));
  assert.ok(query.includes('natural'));
  assert.ok(query.includes('leisure'));
  assert.ok(query.includes('historic'));

  console.log("Test 1 passed: Overpass query generated.");

  // Test 2: Unsupported OSM object type
  assert.throws(
    () =>
      buildOverpassQuery({
        osmType: "N",
        osmId: 123,
      }),
    /not a supported relation/
  );

  console.log("Test 2 passed: Unsupported OSM type rejected.");

  // Test 3: Null relation ID
  assert.throws(
    () =>
      buildOverpassQuery({
        osmType: "R",
        osmId: null,
      }),
    /Invalid OpenStreetMap relation ID/
  );

  console.log("Test 3 passed: Null relation ID rejected.");

  // Test 4: Invalid relation ID
  assert.throws(
    () =>
      buildOverpassQuery({
        osmType: "R",
        osmId: -10,
      }),
    /Invalid OpenStreetMap relation ID/
  );

  console.log("Test 4 passed: Invalid relation ID rejected.");

  // Test 5: Successful API response
  const successResponse = new Response(
    JSON.stringify({
      elements: mockElements,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const fetchedElements = await fetchOverpassElements(
    candidate,
    {
      fetchImpl: createMockFetch(successResponse),
    }
  );

  assert.equal(fetchedElements.length, 2);
  assert.equal(fetchedElements[0].id, 101);
  assert.equal(fetchedElements[1].id, 202);

  console.log("Test 5 passed: API elements parsed successfully.");

  // Test 6: Invalid JSON response
  const invalidJsonResponse = new Response(
    "This is not JSON",
    { status: 200 }
  );

  await assert.rejects(
    () =>
      fetchOverpassElements(candidate, {
        fetchImpl: createMockFetch(invalidJsonResponse),
      }),
    /invalid JSON response/
  );

  console.log("Test 6 passed: Invalid JSON rejected.");

  // Test 7: Malformed response structure
  const malformedResponse = new Response(
    JSON.stringify({
      results: [],
    }),
    { status: 200 }
  );

  await assert.rejects(
    () =>
      fetchOverpassElements(candidate, {
        fetchImpl: createMockFetch(malformedResponse),
      }),
    /unexpected structure/
  );

  console.log("Test 7 passed: Malformed response rejected.");

  // Test 8: HTTP error
  const errorResponse = new Response(
    "Service unavailable",
    { status: 503 }
  );

  await assert.rejects(
    () =>
      fetchOverpassElements(candidate, {
        fetchImpl: createMockFetch(errorResponse),
      }),
    /HTTP 503/
  );

  console.log("Test 8 passed: HTTP errors handled.");

  // Test 9: Successful normalization
  const normalizationResponse = new Response(
    JSON.stringify({
      elements: mockElements,
    }),
    { status: 200 }
  );

  const places = await fetchDestinationPlaces(
    candidate,
    {
      fetchImpl: createMockFetch(normalizationResponse),
    }
  );

  assert.equal(places.length, 2);
  assert.equal(places[0].name, "Example Museum");
  assert.equal(places[0].category, "culture");
  assert.equal(places[0].location, "Goa, India");
  assert.equal(places[0].estimatedCostPerPerson, null);

  assert.equal(places[1].name, "Example Beach");
  assert.equal(places[1].category, "relaxation");

  console.log("Test 9 passed: Places normalized successfully.");

  // Test 10: Timeout handling
  const timeoutFetch: typeof fetch = async (
    _input,
    init
  ) => {
    return new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener(
        "abort",
        () => {
          const error = new Error("Request aborted");
          error.name = "AbortError";
          reject(error);
        },
        { once: true }
      );
    });
  };

  await assert.rejects(
    () =>
      fetchOverpassElements(candidate, {
        fetchImpl: timeoutFetch,
        timeoutMs: 10,
      }),
    /timed out/
  );

  console.log("Test 10 passed: Timeout handled.");

  console.log("\nAll Overpass provider tests passed!");
}

runTests().catch((error) => {
  console.error("Overpass provider tests failed:");
  console.error(error);
  process.exitCode = 1;
});
