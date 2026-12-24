
import {
  calculateGroupActivityCost,
  validatePlaceCandidates,
  schedulePlacesAcrossDays,
  type PlaceCandidate,
  type TripDay,
} from "./src/app/lib/itinerary-engine";

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

function createPlace(
  id: string,
  duration: number,
  cost: number | null = 100
): PlaceCandidate {
  return {
    id,
    name: `Place ${id}`,
    category: "sightseeing",
    location: "Kolkata",
    latitude: null,
    longitude: null,
    estimatedVisitDurationMinutes: duration,
    estimatedCostPerPerson: cost,
  };
}

// --------------------------------------------------
// 1. Group activity cost tests
// --------------------------------------------------

const costPlaces: PlaceCandidate[] = [
  createPlace("place-1", 90, 100),
  createPlace("place-2", 120, 250),
  createPlace("place-3", 60, null),
];

const costResult = calculateGroupActivityCost(costPlaces, 4);

assert(
  costResult.knownTotalCost === 1400,
  "Incorrect group cost calculation."
);

assert(
  costResult.unknownCostCount === 1,
  "Unknown cost count is incorrect."
);

assert(
  costResult.unknownCostPlaceIds[0] === "place-3",
  "Unknown cost place ID is incorrect."
);

assert(
  costResult.isComplete === false,
  "Unknown costs should make the estimate incomplete."
);

console.log("Cost calculation test passed!");

// --------------------------------------------------
// 2. Place validation tests
// --------------------------------------------------

const validationInput: unknown[] = [
  createPlace("valid-1", 90, 100),

  {
    ...createPlace("invalid-name", 60),
    name: "   ",
  },

  {
    ...createPlace("invalid-coordinates", 60),
    latitude: 95,
    longitude: 20,
  },

  {
    ...createPlace("invalid-duration", 60),
    estimatedVisitDurationMinutes: -30,
  },

  {
    ...createPlace("invalid-price", 60),
    estimatedCostPerPerson: -100,
  },

  createPlace("duplicate-id", 60),
  createPlace("duplicate-id", 90),

  createPlace("unknown-cost", 120, null),
];

const validationResult =
  validatePlaceCandidates(validationInput);

assert(
  validationResult.validPlaces.length === 3,
  "Incorrect number of valid places."
);

assert(
  validationResult.errors.length === 5,
  "Incorrect number of validation errors."
);

assert(
  validationResult.validPlaces.some(
    (place) => place.id === "unknown-cost"
  ),
  "A place with unknown cost should remain valid."
);

assert(
  validationResult.errors.some(
    (error) => error.message === "Place name is required."
  ),
  "Empty name was not rejected."
);

assert(
  validationResult.errors.some(
    (error) => error.message.includes("Coordinates")
  ),
  "Invalid coordinates were not rejected."
);

assert(
  validationResult.errors.some(
    (error) => error.message.includes("duration")
  ),
  "Negative duration was not rejected."
);

assert(
  validationResult.errors.some(
    (error) => error.message.includes("cost")
  ),
  "Negative cost was not rejected."
);

assert(
  validationResult.errors.some(
    (error) => error.message === "Duplicate place ID."
  ),
  "Duplicate place ID was not rejected."
);

console.log("Place validation tests passed!");

// --------------------------------------------------
// 3. Scheduling test data
// --------------------------------------------------

const tripDays: TripDay[] = [
  {
    dayNumber: 1,
    date: "2027-01-15",
    isArrivalDay: true,
    isDepartureDay: false,
  },
  {
    dayNumber: 2,
    date: "2027-01-16",
    isArrivalDay: false,
    isDepartureDay: false,
  },
  {
    dayNumber: 3,
    date: "2027-01-17",
    isArrivalDay: false,
    isDepartureDay: true,
  },
];

// --------------------------------------------------
// 4. Daily capacity tests
// --------------------------------------------------

const relaxedSchedule = schedulePlacesAcrossDays(
  tripDays,
  [],
  { pace: "relaxed" }
);

assert(
  relaxedSchedule.days[0].availableMinutes === 240,
  "Relaxed arrival day should have 240 minutes."
);

assert(
  relaxedSchedule.days[1].availableMinutes === 360,
  "Relaxed middle day should have 360 minutes."
);

assert(
  relaxedSchedule.days[2].availableMinutes === 240,
  "Relaxed departure day should have 240 minutes."
);

const balancedSchedule = schedulePlacesAcrossDays(
  tripDays,
  [],
  { pace: "balanced" }
);

assert(
  balancedSchedule.days[1].availableMinutes === 480,
  "Balanced middle day should have 480 minutes."
);

const packedSchedule = schedulePlacesAcrossDays(
  tripDays,
  [],
  { pace: "packed" }
);

assert(
  packedSchedule.days[1].availableMinutes === 600,
  "Packed middle day should have 600 minutes."
);

console.log("Daily capacity tests passed!");

// --------------------------------------------------
// 5. Activity assignment tests
// --------------------------------------------------

const schedulingPlaces = [
  createPlace("museum", 240),
  createPlace("park", 180),
  createPlace("market", 120),
];

const schedule = schedulePlacesAcrossDays(
  tripDays,
  schedulingPlaces,
  { pace: "relaxed" }
);

assert(
  schedule.days[0].activities.length === 1,
  "First activity should fit on arrival day."
);

assert(
  schedule.days[0].activities[0].place.id === "museum",
  "Museum should be assigned to arrival day."
);

assert(
  schedule.days[1].activities.length === 2,
  "Two activities should fit on the middle day."
);

assert(
  schedule.days[1].usedMinutes === 300,
  "Middle day should use 300 minutes."
);

assert(
  schedule.days[1].remainingMinutes === 60,
  "Middle day should have 60 minutes remaining."
);

assert(
  schedule.unscheduledPlaces.length === 0,
  "All three activities should be scheduled."
);

console.log("Activity assignment tests passed!");

// --------------------------------------------------
// 6. Unscheduled place tests
// --------------------------------------------------

const oversizedPlace = createPlace("oversized", 700);
const smallPlace = createPlace("small", 60);

const overflowSchedule = schedulePlacesAcrossDays(
  tripDays,
  [oversizedPlace, smallPlace],
  { pace: "relaxed" }
);

assert(
  overflowSchedule.unscheduledPlaces.length === 1,
  "Oversized activity should remain unscheduled."
);

assert(
  overflowSchedule.unscheduledPlaces[0].place.id === "oversized",
  "Incorrect unscheduled place."
);

assert(
  overflowSchedule.unscheduledPlaces[0].reason === "does_not_fit",
  "Incorrect unscheduled reason."
);

assert(
  overflowSchedule.days[0].activities.length === 1,
  "A smaller activity should still be scheduled."
);

console.log("Unscheduled place tests passed!");

// --------------------------------------------------
// 7. Duplicate scheduling test
// --------------------------------------------------

const duplicatePlace = createPlace("same-place", 60);

const duplicateSchedule = schedulePlacesAcrossDays(
  tripDays,
  [duplicatePlace, duplicatePlace],
  { pace: "relaxed" }
);

const scheduledCount = duplicateSchedule.days.reduce(
  (total, day) => total + day.activities.length,
  0
);

assert(
  scheduledCount === 1,
  "The same place must not be scheduled twice."
);

assert(
  duplicateSchedule.unscheduledPlaces.length === 1,
  "Duplicate place should be reported."
);

assert(
  duplicateSchedule.unscheduledPlaces[0].reason === "duplicate_id",
  "Duplicate place should have the correct reason."
);

console.log("Duplicate scheduling tests passed!");

// --------------------------------------------------
// 8. Custom daily capacity test
// --------------------------------------------------

const customSchedule = schedulePlacesAcrossDays(
  tripDays,
  [],
  {
    pace: "relaxed",
    arrivalDayMinutes: 180,
    departureDayMinutes: 120,
    dailyCapacityOverrides: {
      2: 420,
    },
  }
);

assert(
  customSchedule.days[0].availableMinutes === 180,
  "Custom arrival capacity was not applied."
);

assert(
  customSchedule.days[1].availableMinutes === 420,
  "Custom middle-day override was not applied."
);

assert(
  customSchedule.days[2].availableMinutes === 120,
  "Custom departure capacity was not applied."
);

console.log("Custom capacity tests passed!");

console.log("All itinerary engine tests passed!");
