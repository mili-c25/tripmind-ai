
import assert from "node:assert/strict";

import {
  resolveDestinationCurrency,
} from "./src/app/lib/destination-currency";

import type {
  GeocodingCandidate,
  GeocodingResult,
} from "./src/app/lib/geocoding-provider";

const mockCandidate: GeocodingCandidate = {
  name: "Goa",
  destinationType: "state",
  city: null,
  district: null,
  county: null,
  locality: null,
  state: null,
  country: "India",
  countryCode: "IN",
  locationLabel: "India",
  latitude: 15.3,
  longitude: 74.08,
  osmType: "R",
  osmId: 123,
  osmKey: "place",
  osmValue: "state",
  photonType: "relation",
  adminLevel: "4",
};

async function runTests() {
  // Test 1: Goa resolves to INR.
  const goaResult = await resolveDestinationCurrency(
    "Goa",
    async () => ({
      status: "resolved",
      candidate: mockCandidate,
    })
  );

  assert.equal(goaResult.status, "resolved");

  if (goaResult.status === "resolved") {
    assert.equal(goaResult.currency, "INR");
    assert.equal(goaResult.destination.countryCode, "IN");
  }

  console.log("Test 1 passed: Goa resolves to INR.");

  // Test 2: Paris resolves to EUR.
  const parisCandidate: GeocodingCandidate = {
    ...mockCandidate,
    name: "Paris",
    country: "France",
    countryCode: "FR",
  };

  const parisResult = await resolveDestinationCurrency(
    "Paris",
    async () => ({
      status: "resolved",
      candidate: parisCandidate,
    })
  );

  assert.equal(parisResult.status, "resolved");

  if (parisResult.status === "resolved") {
    assert.equal(parisResult.currency, "EUR");
  }

  console.log("Test 2 passed: Paris resolves to EUR.");

  // Test 3: Ambiguous destinations remain ambiguous.
  const ambiguousResult = await resolveDestinationCurrency(
    "Springfield",
    async () => ({
      status: "ambiguous",
      candidates: [mockCandidate, parisCandidate],
    })
  );

  assert.equal(ambiguousResult.status, "ambiguous");

  if (ambiguousResult.status === "ambiguous") {
    assert.equal(ambiguousResult.candidates.length, 2);
  }

  console.log("Test 3 passed: Ambiguous destinations.");

  // Test 4: Missing destinations remain not_found.
  const notFoundResult = await resolveDestinationCurrency(
    "Unknown",
    async () => ({
      status: "not_found",
      candidates: [],
    })
  );

  assert.equal(notFoundResult.status, "not_found");

  console.log("Test 4 passed: Destination not found.");

  // Test 5: Unsupported country currency is not guessed.
  const unsupportedCandidate: GeocodingCandidate = {
    ...mockCandidate,
    country: "Unknown",
    countryCode: "XX",
  };

  const unsupportedResult = await resolveDestinationCurrency(
    "Unknown",
    async () => ({
      status: "resolved",
      candidate: unsupportedCandidate,
    })
  );

  assert.equal(
    unsupportedResult.status,
    "currency_unavailable"
  );

  console.log("Test 5 passed: Unsupported currency mapping.");

  // Test 6: Empty destination is rejected.
  await assert.rejects(
    () =>
      resolveDestinationCurrency(" ", async () => ({
        status: "not_found",
        candidates: [],
      })),
    /Destination cannot be empty/
  );

  console.log("Test 6 passed: Empty destination rejection.");

  console.log("\nAll destination-currency integration tests passed!");
}

runTests().catch((error) => {
  console.error("Tests failed:", error);
  process.exitCode = 1;
});
