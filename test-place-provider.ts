
import assert from "node:assert/strict";

import {
  normalizeOverpassPlaces,
  type OverpassElement,
} from "./src/app/lib/place-provider";

import {
  generateTripDays,
  validatePlaceCandidates,
  schedulePlacesAcrossDays,
} from "./src/app/lib/itinerary-engine";

const mockElements: OverpassElement[] = [
  {
    type: "node",
    id: 101,
    lat: 15.2992,
    lon: 74.1240,
    tags: {
      name: "Kuskem Waterfall",
      tourism: "attraction",
    },
  },
  {
    type: "way",
    id: 202,
    center: {
      lat: 15.4000,
      lon: 74.1000,
    },
    tags: {
      name: "Heritage Museum",
      tourism: "museum",
    },
  },
  {
    type: "node",
    id: 303,
    lat: 15.5000,
    lon: 74.2000,
    tags: {
      name: "Hill Viewpoint",
      tourism: "viewpoint",
    },
  },
  {
    type: "way",
    id: 404,
    center: {
      lat: 15.6000,
      lon: 74.3000,
    },
    tags: {
      name: "Example Beach",
      natural: "beach",
    },
  },
  {
    type: "node",
    id: 505,
    lat: 15.7000,
    lon: 74.4000,
    tags: {
      name: "Example Park",
      leisure: "park",
    },
  },
  {
    type: "node",
    id: 606,
    lat: 15.8000,
    lon: 74.5000,
    tags: {
      name: "Example Temple",
      amenity: "place_of_worship",
    },
  },
  {
    type: "node",
    id: 707,
    tags: {
      name: "Unknown Location",
      tourism: "attraction",
    },
  },
  {
    type: "node",
    id: 808,
    lat: 15.9000,
    lon: 74.6000,
    tags: {
      tourism: "attraction",
    },
  },
  {
    type: "node",
    id: 101,
    lat: 15.2992,
    lon: 74.1240,
    tags: {
      name: "Kuskem Waterfall",
      tourism: "attraction",
    },
  },
];

const places = normalizeOverpassPlaces(
  mockElements,
  "Goa, India"
);

// Test 1
assert.equal(places.length, 5);
console.log("Passed: Unsupported and invalid records are excluded.");

// Test 2
assert.equal(places[0].latitude, 15.2992);
assert.equal(places[0].longitude, 74.1240);
console.log("Passed: Node coordinates are correctly mapped.");

// Test 3
assert.equal(places[1].latitude, 15.4000);
assert.equal(places[1].longitude, 74.1000);
console.log("Passed: Way centre coordinates are correctly mapped.");

// Test 4
assert.equal(places[0].id, "node/101");
assert.equal(places[1].id, "way/202");
console.log("Passed: OpenStreetMap IDs are preserved.");

// Test 5
assert.equal(places[0].category, "sightseeing");
assert.equal(places[1].category, "culture");
assert.equal(places[2].category, "sightseeing");
assert.equal(places[3].category, "relaxation");
assert.equal(places[4].category, "relaxation");
console.log("Passed: Place categories are mapped correctly.");

// Test 6
assert.equal(places[0].estimatedVisitDurationMinutes, 90);
assert.equal(places[1].estimatedVisitDurationMinutes, 90);
assert.equal(places[2].estimatedVisitDurationMinutes, 45);
assert.equal(places[3].estimatedVisitDurationMinutes, 120);
assert.equal(places[4].estimatedVisitDurationMinutes, 60);
console.log("Passed: Default visit durations are assigned.");

// Test 7
assert.ok(
  places.every((place) => place.estimatedCostPerPerson === null)
);
console.log("Passed: Unknown costs are not fabricated.");

// Test 8
assert.ok(
  places.every((place) => place.location === "Goa, India")
);
console.log("Passed: Destination labels are assigned.");

// Test 9
assert.throws(
  () => normalizeOverpassPlaces(mockElements, "   "),
  /Destination is required/
);
console.log("Passed: Empty destinations are rejected.");

// Test 10: Engine validation integration
const validation = validatePlaceCandidates(places);

assert.equal(validation.errors.length, 0);
assert.equal(validation.validPlaces.length, 5);

console.log(
  "Passed: All normalised places pass itinerary engine validation."
);

// Test 11: Generate trip days
const tripDays = generateTripDays(
  "2027-01-15",
  "2027-01-17"
);

assert.equal(tripDays.length, 3);
assert.equal(tripDays[0].isArrivalDay, true);
assert.equal(tripDays[2].isDepartureDay, true);

console.log("Passed: Trip days are generated correctly.");

// Test 12: Schedule validated places
const schedule = schedulePlacesAcrossDays(
  tripDays,
  validation.validPlaces,
  { pace: "balanced" }
);

const scheduledCount = schedule.days.reduce(
  (total, day) => total + day.activities.length,
  0
);

assert.equal(scheduledCount, 5);
assert.equal(schedule.unscheduledPlaces.length, 0);

console.log("Passed: All five places are scheduled successfully.");

console.log("\nAll place provider and integration tests passed!");
