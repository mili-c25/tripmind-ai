
import assert from "node:assert/strict";

import { estimateTripCost } from "./src/app/lib/trip-cost-estimator";

import type { GeocodingCandidate } from "./src/app/lib/geocoding-provider";

import type { BudgetLevel } from "./src/app/lib/activity-cost-estimator";

function createDestination(
  name: string,
  country: string,
  countryCode: string,
  destinationType: string = "city"
): GeocodingCandidate {
  return {
    name,
    city: name,
    country,
    countryCode,
    destinationType,
    locationLabel: `${name}, ${country}`,
  } as GeocodingCandidate;
}

function runTest(name: string, test: () => void): void {
  try {
    test();
    console.log(`PASS: ${name}`);
  } catch (error) {
    console.error(`FAIL: ${name}`);
    throw error;
  }
}

function estimate(
  destination: GeocodingCandidate,
  options: {
    travellers?: number;
    numberOfDays?: number;
    budgetLevel?: BudgetLevel;
    activityCostMin?: number;
    activityCostMax?: number;
  } = {}
) {
  return estimateTripCost({
    destination,
    currency: "INR",
    budgetLevel: options.budgetLevel ?? "standard",
    travellers: options.travellers ?? 2,
    numberOfDays: options.numberOfDays ?? 3,
    activityCostMin: options.activityCostMin ?? 1000,
    activityCostMax: options.activityCostMax ?? 2000,
  });
}

console.log("\nRunning TripMind trip cost estimator tests...\n");

// 1. Different cities should produce different estimates.
runTest("City-level pricing differentiates Kolkata, Goa and Mumbai", () => {
  const kolkata = estimate(
    createDestination("Kolkata", "India", "IN")
  );

  const goa = estimate(
    createDestination("Goa", "India", "IN")
  );

  const mumbai = estimate(
    createDestination("Mumbai", "India", "IN")
  );

  assert.notEqual(kolkata.total.estimated, goa.total.estimated);
  assert.notEqual(goa.total.estimated, mumbai.total.estimated);

  assert.ok(kolkata.total.estimated < goa.total.estimated);
  assert.ok(goa.total.estimated < mumbai.total.estimated);

  assert.equal(kolkata.pricingBasis, "city");
  assert.equal(goa.pricingBasis, "city");
  assert.equal(mumbai.pricingBasis, "city");
});

// 2. Budget levels should affect the overall estimate.
runTest("Budget levels change accommodation, food and transport costs", () => {
  const destination = createDestination("Kolkata", "India", "IN");

  const budget = estimate(destination, {
    budgetLevel: "budget",
  });

  const standard = estimate(destination, {
    budgetLevel: "standard",
  });

  const premium = estimate(destination, {
    budgetLevel: "premium",
  });

  assert.ok(budget.total.estimated < standard.total.estimated);
  assert.ok(standard.total.estimated < premium.total.estimated);
});

// 3. Room calculation should follow two travellers per room.
runTest("Room count follows the two-travellers-per-room assumption", () => {
  const destination = createDestination("Kolkata", "India", "IN");

  assert.equal(estimate(destination, { travellers: 1 }).numberOfRooms, 1);
  assert.equal(estimate(destination, { travellers: 2 }).numberOfRooms, 1);
  assert.equal(estimate(destination, { travellers: 3 }).numberOfRooms, 2);
  assert.equal(estimate(destination, { travellers: 4 }).numberOfRooms, 2);
  assert.equal(estimate(destination, { travellers: 5 }).numberOfRooms, 3);
  assert.equal(estimate(destination, { travellers: 6 }).numberOfRooms, 3);
});

// 4. Accommodation should depend on overnight stays.
runTest("Accommodation is zero for a one-day trip", () => {
  const result = estimate(
    createDestination("Kolkata", "India", "IN"),
    { numberOfDays: 1 }
  );

  assert.equal(result.numberOfNights, 0);
  assert.equal(result.accommodation.min, 0);
  assert.equal(result.accommodation.max, 0);
});

// 5. Food and transport should include every trip day.
runTest("Food and transport are calculated for all trip days", () => {
  const destination = createDestination("Kolkata", "India", "IN");

  const threeDays = estimate(destination, {
    numberOfDays: 3,
  });

  const sixDays = estimate(destination, {
    numberOfDays: 6,
  });

  assert.ok(sixDays.food.estimated > threeDays.food.estimated);
  assert.ok(
    sixDays.localTransport.estimated >
      threeDays.localTransport.estimated
  );
});

// 6. International currency profiles should work.
runTest("International destination uses its supplied currency", () => {
  const paris = estimateTripCost({
    destination: createDestination("Paris", "France", "FR"),
    currency: "EUR",
    budgetLevel: "standard",
    travellers: 2,
    numberOfDays: 4,
    activityCostMin: 100,
    activityCostMax: 200,
  });

  assert.equal(paris.currency, "EUR");
  assert.equal(paris.pricingBasis, "city");
  assert.equal(paris.pricingLocation, "Paris");
  assert.ok(paris.total.estimated > 0);
});

// 7. Unknown city should use country-level pricing.
runTest("Unknown city falls back to country-level pricing", () => {
  const result = estimate(
    createDestination("Siliguri", "India", "IN")
  );

  assert.equal(result.pricingBasis, "country");
  assert.equal(result.pricingLocation, "India");
});

// 8. Activity costs should not receive budget multiplier twice.
runTest("Activity estimates are not multiplied by budget level again", () => {
  const destination = createDestination("Kolkata", "India", "IN");

  const budget = estimate(destination, {
    budgetLevel: "budget",
    activityCostMin: 1000,
    activityCostMax: 2000,
  });

  const premium = estimate(destination, {
    budgetLevel: "premium",
    activityCostMin: 1000,
    activityCostMax: 2000,
  });

  assert.equal(budget.activities.min, premium.activities.min);
  assert.equal(budget.activities.max, premium.activities.max);
});

// 9. Total should equal the sum of all expense categories.
runTest("Total estimate equals the sum of expense categories", () => {
  const result = estimate(
    createDestination("Goa", "India", "IN")
  );

  assert.equal(
    result.total.min,
    result.accommodation.min +
      result.food.min +
      result.localTransport.min +
      result.activities.min
  );

  assert.equal(
    result.total.max,
    result.accommodation.max +
      result.food.max +
      result.localTransport.max +
      result.activities.max
  );
});

// 10. Per-person estimate should be based on group total.
runTest("Per-person estimate is calculated correctly", () => {
  const result = estimate(
    createDestination("Goa", "India", "IN"),
    { travellers: 2 }
  );

  assert.equal(
    result.perPerson.min,
    Math.round(result.total.min / 2)
  );

  assert.equal(
    result.perPerson.max,
    Math.round(result.total.max / 2)
  );
});

// 11. Invalid traveller count should be rejected.
runTest("Invalid traveller count is rejected", () => {
  assert.throws(
    () =>
      estimate(
        createDestination("Kolkata", "India", "IN"),
        { travellers: 0 }
      ),
    /Traveller count must be a positive integer/
  );
});

// 12. Invalid trip duration should be rejected.
runTest("Invalid trip duration is rejected", () => {
  assert.throws(
    () =>
      estimate(
        createDestination("Kolkata", "India", "IN"),
        { numberOfDays: 0 }
      ),
    /Trip duration must be at least one day/
  );
});

// 13. Invalid activity range should be rejected.
runTest("Invalid activity cost range is rejected", () => {
  assert.throws(
    () =>
      estimate(
        createDestination("Kolkata", "India", "IN"),
        {
          activityCostMin: 2000,
          activityCostMax: 1000,
        }
      ),
    /Invalid activity cost range/
  );
});

// 14. Unsupported currency should be rejected.
runTest("Unsupported currency is rejected", () => {
  assert.throws(
    () =>
      estimateTripCost({
        destination: createDestination("Kolkata", "India", "IN"),
        currency: "XYZ",
        budgetLevel: "standard",
        travellers: 2,
        numberOfDays: 3,
        activityCostMin: 100,
        activityCostMax: 200,
      }),
    /No trip cost profile available/
  );
});

console.log("\nAll TripMind trip cost estimator tests passed!\n");
