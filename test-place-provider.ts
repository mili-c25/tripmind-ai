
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
    id: 909,
    lat: 15.8100,
    lon: 74.5100,
    tags: {
      name: "Example Art Gallery",
      tourism: "gallery",
    },
  },
  {
    type: "node",
    id: 910,
    lat: 15.8200,
    lon: 74.5200,
    tags: {
      name: "Example Theme Park",
      tourism: "theme_park",
    },
  },
  {
    type: "node",
    id: 911,
    lat: 15.8300,
    lon: 74.5300,
    tags: {
      name: "Example Waterfall",
      natural: "waterfall",
    },
  },
  {
    type: "node",
    id: 912,
    lat: 15.8400,
    lon: 74.5400,
    tags: {
      name: "Example Garden",
      leisure: "garden",
    },
  },
  {
    type: "node",
    id: 913,
    lat: 15.8500,
    lon: 74.5500,
    tags: {
      name: "Example Nature Reserve",
      leisure: "nature_reserve",
    },
  },
  {
    type: "node",
    id: 914,
    lat: 15.8600,
    lon: 74.5600,
    tags: {
      name: "Example Historic Fort",
      historic: "castle",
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

// Test 1: Valid records are included and invalid/duplicate records excluded.
assert.equal(places.length, 12);

console.log(
  "Passed: Supported places are included and invalid or duplicate records are excluded."
);

// Test 2: Node coordinates
assert.equal(places[0].latitude, 15.2992);
assert.equal(places[0].longitude, 74.1240);

console.log("Passed: Node coordinates are correctly mapped.");

// Test 3: Way centre coordinates
assert.equal(places[1].latitude, 15.4000);
assert.equal(places[1].longitude, 74.1000);

console.log("Passed: Way centre coordinates are correctly mapped.");

// Test 4: OpenStreetMap IDs
assert.equal(places[0].id, "node/101");
assert.equal(places[1].id, "way/202");

console.log("Passed: OpenStreetMap IDs are preserved.");

// Test 5: Existing category mappings
assert.equal(places[0].category, "sightseeing");
assert.equal(places[1].category, "culture");
assert.equal(places[2].category, "sightseeing");
assert.equal(places[3].category, "relaxation");
assert.equal(places[4].category, "relaxation");

console.log("Passed: Existing attraction categories are mapped correctly.");

// Test 6: Religious landmarks are included
const temple = places.find(
  (place) => place.name === "Example Temple"
);

assert.ok(temple);
assert.equal(temple.category, "culture");
assert.equal(temple.estimatedVisitDurationMinutes, 60);

console.log("Passed: Religious places are included as cultural attractions.");

// Test 7: Additional global attraction categories
const gallery = places.find(
  (place) => place.name === "Example Art Gallery"
);

const themePark = places.find(
  (place) => place.name === "Example Theme Park"
);

const waterfall = places.find(
  (place) => place.name === "Example Waterfall"
);

const garden = places.find(
  (place) => place.name === "Example Garden"
);

const natureReserve = places.find(
  (place) => place.name === "Example Nature Reserve"
);

const historicFort = places.find(
  (place) => place.name === "Example Historic Fort"
);

assert.ok(gallery);
assert.equal(gallery.category, "culture");
assert.equal(gallery.estimatedVisitDurationMinutes, 60);

assert.ok(themePark);
assert.equal(themePark.category, "sightseeing");
assert.equal(themePark.estimatedVisitDurationMinutes, 180);

assert.ok(waterfall);
assert.equal(waterfall.category, "sightseeing");
assert.equal(waterfall.estimatedVisitDurationMinutes, 90);

assert.ok(garden);
assert.equal(garden.category, "relaxation");
assert.equal(garden.estimatedVisitDurationMinutes, 60);

assert.ok(natureReserve);
assert.equal(natureReserve.category, "sightseeing");
assert.equal(natureReserve.estimatedVisitDurationMinutes, 120);

assert.ok(historicFort);
assert.equal(historicFort.category, "culture");
assert.equal(historicFort.estimatedVisitDurationMinutes, 60);

console.log("Passed: Additional global attraction categories are mapped correctly.");

// Test 8: Default visit durations
assert.equal(places[0].estimatedVisitDurationMinutes, 90);
assert.equal(places[1].estimatedVisitDurationMinutes, 90);
assert.equal(places[2].estimatedVisitDurationMinutes, 45);
assert.equal(places[3].estimatedVisitDurationMinutes, 120);
assert.equal(places[4].estimatedVisitDurationMinutes, 60);

console.log("Passed: Default visit durations are assigned correctly.");

// Test 9: Unknown costs are not fabricated
assert.ok(
  places.every(
    (place) => place.estimatedCostPerPerson === null
  )
);

console.log("Passed: Unknown costs are not fabricated.");

// Test 10: Destination labels
assert.ok(
  places.every(
    (place) => place.location === "Goa, India"
  )
);

console.log("Passed: Destination labels are assigned.");

// Test 11: Empty destination validation
assert.throws(
  () => normalizeOverpassPlaces(mockElements, "   "),
  /Destination is required/
);

console.log("Passed: Empty destinations are rejected.");

// Test 12: Engine validation integration
const validation = validatePlaceCandidates(places);

assert.equal(validation.errors.length, 0);
assert.equal(validation.validPlaces.length, 12);

console.log(
  "Passed: All normalised places pass itinerary engine validation."
);

// Test 13: Generate trip days
const tripDays = generateTripDays(
  "2027-01-15",
  "2027-01-17"
);

assert.equal(tripDays.length, 3);
assert.equal(tripDays[0].isArrivalDay, true);
assert.equal(tripDays[2].isDepartureDay, true);

console.log("Passed: Trip days are generated correctly.");

// Test 14: Schedule validated places
const schedule = schedulePlacesAcrossDays(
  tripDays,
  validation.validPlaces,
  { pace: "balanced" }
);

const scheduledCount = schedule.days.reduce(
  (total, day) => total + day.activities.length,
  0
);

assert.equal(scheduledCount, 11);
assert.equal(schedule.unscheduledPlaces.length, 1);

assert.equal(
  schedule.unscheduledPlaces[0].place.name,
  "Example Nature Reserve"
);

assert.equal(
  schedule.unscheduledPlaces[0].reason,
  "does_not_fit"
);

console.log(
  "Passed: Scheduler respects daily capacity and reports the unscheduled place."
);

console.log("\nAll place provider and integration tests passed!");
