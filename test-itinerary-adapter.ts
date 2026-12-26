
import assert from "node:assert/strict";

import {
  adaptScheduleToItinerary,
} from "./src/app/lib/itinerary-adapter";

import {
  generateTripDays,
  schedulePlacesAcrossDays,
  validatePlaceCandidates,
  type PlaceCandidate,
} from "./src/app/lib/itinerary-engine";

const destination = "Goa, India";
const travellers = 2;

const rawPlaces: PlaceCandidate[] = [
  {
    id: "node/101",
    name: "Example Beach",
    category: "relaxation",
    location: destination,
    latitude: 15.2993,
    longitude: 74.124,
    estimatedVisitDurationMinutes: 120,
    estimatedCostPerPerson: null,
  },
  {
    id: "node/102",
    name: "Example Museum",
    category: "culture",
    location: destination,
    latitude: 15.3100,
    longitude: 74.0800,
    estimatedVisitDurationMinutes: 90,
    estimatedCostPerPerson: 100,
  },
  {
    id: "node/103",
    name: "Example Viewpoint",
    category: "sightseeing",
    location: destination,
    latitude: 15.3200,
    longitude: 74.0900,
    estimatedVisitDurationMinutes: 45,
    estimatedCostPerPerson: 50,
  },
];

function createSchedule() {
  const validation = validatePlaceCandidates(rawPlaces);

  assert.equal(
    validation.errors.length,
    0,
    "Test places should pass validation."
  );

  const days = generateTripDays(
    "2027-01-15",
    "2027-01-17"
  );

  return schedulePlacesAcrossDays(
    days,
    validation.validPlaces,
    { pace: "balanced" }
  );
}

function testBasicConversion() {
  const schedule = createSchedule();

  const itinerary = adaptScheduleToItinerary(
    schedule,
    destination,
    travellers,
    "INR"
  );

  assert.equal(itinerary.destination, destination);
  assert.equal(itinerary.currency, "INR");
  assert.equal(itinerary.days.length, 3);

  console.log("Passed: Basic itinerary conversion.");
}

function testActivityConversion() {
  const schedule = createSchedule();

  const itinerary = adaptScheduleToItinerary(
    schedule,
    destination,
    travellers,
    "INR"
  );

  const activities = itinerary.days.flatMap(
    (day) => day.activities
  );

  assert.equal(activities.length, 3);

  assert.equal(
    activities[0].name,
    "Example Beach"
  );

  assert.equal(
    activities[0].duration,
    "120 minutes"
  );

  assert.equal(
    activities[0].startTime,
    null
  );

  console.log("Passed: Activity conversion.");
}

function testUnknownCosts() {
  const schedule = createSchedule();

  const itinerary = adaptScheduleToItinerary(
    schedule,
    destination,
    travellers,
    "INR"
  );

  const activities = itinerary.days.flatMap(
    (day) => day.activities
  );

  assert.equal(
    activities[0].estimatedCost,
    null
  );

  assert.equal(itinerary.unknownCostCount, 1);
  assert.equal(itinerary.isCostEstimateComplete, false);
  assert.equal(itinerary.totalEstimatedCost, null);

  console.log("Passed: Unknown costs remain unknown.");
}

function testGroupActivityCosts() {
  const schedule = createSchedule();

  const itinerary = adaptScheduleToItinerary(
    schedule,
    destination,
    travellers,
    "INR"
  );

  assert.equal(
    itinerary.knownActivityCostTotal,
    300
  );

  console.log("Passed: Group activity cost calculation.");
}

function testUnscheduledPlaceCount() {
  const schedule = createSchedule();

  const itinerary = adaptScheduleToItinerary(
    schedule,
    destination,
    travellers,
    "INR"
  );

  assert.equal(
    itinerary.unscheduledPlaceCount,
    schedule.unscheduledPlaces.length
  );

  console.log("Passed: Unscheduled place count.");
}

function testInvalidInputs() {
  const schedule = createSchedule();

  assert.throws(
    () =>
      adaptScheduleToItinerary(
        schedule,
        "",
        travellers,
        "INR"
      ),
    /Destination is required/
  );

  assert.throws(
    () =>
      adaptScheduleToItinerary(
        schedule,
        destination,
        0,
        "INR"
      ),
    /Traveller count must be a positive integer/
  );

  assert.throws(
    () =>
      adaptScheduleToItinerary(
        schedule,
        destination,
        travellers,
        ""
      ),
    /Currency is required/
  );

  console.log("Passed: Invalid inputs are rejected.");
}

function runTests() {
  testBasicConversion();
  testActivityConversion();
  testUnknownCosts();
  testGroupActivityCosts();
  testUnscheduledPlaceCount();
  testInvalidInputs();

  console.log("\nAll itinerary adapter tests passed!");
}

runTests();
