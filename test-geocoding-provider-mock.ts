
import {
  geocodeDestination,
} from "./src/app/lib/geocoding-provider";

type MockFeature = {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: {
    name: string;
    osm_type: string;
    osm_id: number;
    osm_key: string;
    osm_value: string;
    country?: string;
    countrycode?: string;
    state?: string;
    county?: string;
    type?: string;
  };
};

function createFeature(
  name: string,
  osmId: number,
  destinationType: string,
  country: string,
  countryCode: string,
  state?: string,
  county?: string
): MockFeature {
  return {
    type: "Feature",
    geometry: {
      type: "Point",
      coordinates: [77.0 + osmId / 100000, 15.0],
    },
    properties: {
      name,
      osm_type: "R",
      osm_id: osmId,
      osm_key: "place",
      osm_value: destinationType,
      country,
      countrycode: countryCode,
      state,
      county,
      type: destinationType,
    },
  };
}

function createMockResponse(features: MockFeature[]): Response {
  return new Response(
    JSON.stringify({
      type: "FeatureCollection",
      features,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
}

async function runTests() {
  const originalFetch = globalThis.fetch;

  try {
    // Test 1: A unique destination resolves.
    globalThis.fetch = async () =>
      createMockResponse([
        createFeature(
          "Paris",
          101,
          "city",
          "France",
          "FR",
          "Île-de-France"
        ),
      ]);

    const uniqueResult = await geocodeDestination("Paris, France");

    if (
      uniqueResult.status !== "resolved" ||
      uniqueResult.candidate.name !== "Paris"
    ) {
      throw new Error("Test 1 failed: unique destination did not resolve.");
    }

    console.log("Test 1 passed: unique destination resolves.");

    // Test 2: Multiple destinations remain ambiguous.
    globalThis.fetch = async () =>
      createMockResponse([
        createFeature("Springfield", 201, "city", "USA", "US", "Ohio"),
        createFeature("Springfield", 202, "city", "USA", "US", "Illinois"),
      ]);

    const ambiguousResult = await geocodeDestination("Springfield");

    if (
      ambiguousResult.status !== "ambiguous" ||
      ambiguousResult.candidates.length !== 2
    ) {
      throw new Error("Test 2 failed: ambiguity was not detected.");
    }

    console.log("Test 2 passed: multiple destinations remain ambiguous.");

    // Test 3: Settlement-type ranking is respected.
    globalThis.fetch = async () =>
      createMockResponse([
        createFeature("Goa", 301, "town", "Philippines", "PH"),
        createFeature("Goa", 302, "state", "India", "IN"),
        createFeature("Goa", 303, "village", "Russia", "RU"),
      ]);

    const rankingResult = await geocodeDestination("Goa");

    if (rankingResult.status !== "ambiguous") {
      throw new Error("Test 3 failed: Goa should remain ambiguous.");
    }

    if (
      rankingResult.candidates[0].destinationType !== "state" ||
      rankingResult.candidates[1].destinationType !== "town" ||
      rankingResult.candidates[2].destinationType !== "village"
    ) {
      throw new Error("Test 3 failed: settlement ranking is incorrect.");
    }

    console.log("Test 3 passed: settlement-type ranking is correct.");

    // Test 4: Geographic qualifiers filter candidates.
    globalThis.fetch = async () =>
      createMockResponse([
        createFeature("Goa", 401, "state", "India", "IN"),
        createFeature("Goa", 402, "town", "Philippines", "PH", "Camarines Sur"),
      ]);

    const qualifiedResult = await geocodeDestination("Goa, India");

    if (
      qualifiedResult.status !== "resolved" ||
      qualifiedResult.candidate.country !== "India"
    ) {
      throw new Error("Test 4 failed: country qualifier was not applied.");
    }

    console.log("Test 4 passed: geographic qualifiers work.");

    // Test 5: Unsupported destination types are excluded.
    globalThis.fetch = async () =>
      createMockResponse([
        createFeature("Paris", 501, "city", "France", "FR"),
        createFeature("Paris", 502, "building", "France", "FR"),
      ]);

    const supportedResult = await geocodeDestination("Paris");

    if (
      supportedResult.status !== "resolved" ||
      supportedResult.candidate.osmId !== 501
    ) {
      throw new Error("Test 5 failed: unsupported feature was not excluded.");
    }

    console.log("Test 5 passed: unsupported feature is excluded.");

    // Test 6: Nonexistent destinations return not_found.
    globalThis.fetch = async () =>
      createMockResponse([
        createFeature("Paris", 601, "city", "France", "FR"),
      ]);

    const missingResult = await geocodeDestination("NonexistentPlace");

    if (missingResult.status !== "not_found") {
      throw new Error("Test 6 failed: nonexistent destination was not rejected.");
    }

    console.log("Test 6 passed: nonexistent destination returns not_found.");

    // Test 7: Duplicate OSM objects are removed.
    const duplicateFeature = createFeature(
      "Kolkata",
      701,
      "city",
      "India",
      "IN",
      "West Bengal"
    );

    globalThis.fetch = async () =>
      createMockResponse([
        duplicateFeature,
        duplicateFeature,
      ]);

    const duplicateResult = await geocodeDestination("Kolkata");

    if (
      duplicateResult.status !== "resolved" ||
      duplicateResult.candidate.osmId !== 701
    ) {
      throw new Error("Test 7 failed: duplicate OSM objects were not removed.");
    }

    console.log("Test 7 passed: duplicate OSM objects are removed.");

    // Test 8: Invalid coordinates are rejected.
    const invalidLatitude = createFeature(
      "InvalidPlace",
      801,
      "city",
      "India",
      "IN"
    );

    const invalidLongitude = createFeature(
      "InvalidPlace",
      802,
      "city",
      "India",
      "IN"
    );

    // Latitude must be between -90 and 90.
    invalidLatitude.geometry.coordinates[1] = 95;

    // Longitude must be between -180 and 180.
    invalidLongitude.geometry.coordinates[0] = 200;

    globalThis.fetch = async () =>
      createMockResponse([
        invalidLatitude,
        invalidLongitude,
      ]);

    const invalidResult = await geocodeDestination("InvalidPlace");

    if (invalidResult.status !== "not_found") {
      throw new Error("Test 8 failed: invalid coordinates were accepted.");
    }

    console.log("Test 8 passed: invalid coordinates are rejected.");

    console.log("\nAll 8 mocked geocoding tests passed!");
  } finally {
    // Restore the original fetch function.
    globalThis.fetch = originalFetch;
  }
}

runTests().catch((error) => {
  console.error("Mock geocoding tests failed:", error);
  process.exitCode = 1;
});
