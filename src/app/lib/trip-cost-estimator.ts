
import type { GeocodingCandidate } from "./geocoding-provider";
import type { BudgetLevel } from "./activity-cost-estimator";

type CostRange = {
  min: number;
  max: number;
};

type DestinationBaseProfile = {
  accommodationPerRoomPerNight: CostRange;
  foodPerPersonPerDay: CostRange;
  transportPerPersonPerDay: CostRange;
};

export type DestinationPricingBasis = "city" | "country";

export type TripExpenseEstimate = {
  min: number;
  max: number;
  estimated: number;
};

export type TripCostEstimate = {
  currency: string;
  destination: string;
  pricingBasis: DestinationPricingBasis;
  pricingLocation: string;

  travellers: number;
  numberOfDays: number;
  numberOfNights: number;
  numberOfRooms: number;

  accommodation: TripExpenseEstimate;
  food: TripExpenseEstimate;
  localTransport: TripExpenseEstimate;
  activities: TripExpenseEstimate;

  total: TripExpenseEstimate;
  perPerson: TripExpenseEstimate;

  assumptions: string[];
};

export type TripCostEstimatorInput = {
  destination: GeocodingCandidate;
  currency: string;
  budgetLevel: BudgetLevel;
  travellers: number;
  numberOfDays: number;

  // These are already group totals from the activity estimator.
  activityCostMin: number;
  activityCostMax: number;
};

// Indicative baseline costs in destination currency.
// Accommodation is priced per room/night.
// Food and transport are priced per person/day.
const currencyProfiles: Record<string, DestinationBaseProfile> = {
  INR: {
    accommodationPerRoomPerNight: { min: 1800, max: 3500 },
    foodPerPersonPerDay: { min: 500, max: 1000 },
    transportPerPersonPerDay: { min: 300, max: 700 },
  },
  USD: {
    accommodationPerRoomPerNight: { min: 90, max: 160 },
    foodPerPersonPerDay: { min: 35, max: 65 },
    transportPerPersonPerDay: { min: 15, max: 35 },
  },
  EUR: {
    accommodationPerRoomPerNight: { min: 80, max: 150 },
    foodPerPersonPerDay: { min: 30, max: 60 },
    transportPerPersonPerDay: { min: 15, max: 30 },
  },
  GBP: {
    accommodationPerRoomPerNight: { min: 75, max: 140 },
    foodPerPersonPerDay: { min: 30, max: 55 },
    transportPerPersonPerDay: { min: 15, max: 30 },
  },
  JPY: {
    accommodationPerRoomPerNight: { min: 9000, max: 16000 },
    foodPerPersonPerDay: { min: 3500, max: 6500 },
    transportPerPersonPerDay: { min: 1500, max: 3000 },
  },
  AED: {
    accommodationPerRoomPerNight: { min: 250, max: 450 },
    foodPerPersonPerDay: { min: 80, max: 150 },
    transportPerPersonPerDay: { min: 30, max: 70 },
  },
  AUD: {
    accommodationPerRoomPerNight: { min: 120, max: 220 },
    foodPerPersonPerDay: { min: 45, max: 80 },
    transportPerPersonPerDay: { min: 20, max: 45 },
  },
  CAD: {
    accommodationPerRoomPerNight: { min: 110, max: 190 },
    foodPerPersonPerDay: { min: 40, max: 75 },
    transportPerPersonPerDay: { min: 20, max: 40 },
  },
  SGD: {
    accommodationPerRoomPerNight: { min: 120, max: 220 },
    foodPerPersonPerDay: { min: 35, max: 70 },
    transportPerPersonPerDay: { min: 15, max: 35 },
  },
  THB: {
    accommodationPerRoomPerNight: { min: 1200, max: 2500 },
    foodPerPersonPerDay: { min: 500, max: 1000 },
    transportPerPersonPerDay: { min: 150, max: 400 },
  },
};

// Country-level adjustments to the currency baseline.
// Countries without a configured adjustment use 1.
const countryMultipliers: Record<string, number> = {
  IN: 0.9,
  US: 1.15,
  FR: 1.15,
  DE: 1.05,
  IT: 1.05,
  ES: 0.95,
  GB: 1.2,
  JP: 1.05,
  AE: 1.05,
  AU: 1.15,
  CA: 1.1,
  SG: 1.2,
  TH: 0.9,
};

// City-level adjustments override the country-level adjustment.
// Keys are normalized city names.
const cityMultipliers: Record<string, number> = {
  // India
  kolkata: 0.85,
  goa: 1.15,
  mumbai: 1.4,
  delhi: 1.15,
  newdelhi: 1.15,
  bengaluru: 1.2,
  bangalore: 1.2,
  jaipur: 0.9,
  varanasi: 0.85,
  kochi: 1.0,
  chennai: 1.1,
  hyderabad: 1.1,
  pune: 1.15,
  shimla: 1.1,
  manali: 1.2,
  udaipur: 1.05,

  // International destinations
  paris: 1.35,
  london: 1.45,
  tokyo: 1.3,
  osaka: 1.15,
  dubai: 1.25,
  singapore: 1.3,
  sydney: 1.25,
  melbourne: 1.15,
  toronto: 1.2,
  vancouver: 1.25,
  bangkok: 1.05,
  phuket: 1.2,
  rome: 1.2,
  barcelona: 1.15,
  berlin: 1.1,
};

const budgetMultipliers: Record<BudgetLevel, number> = {
  budget: 0.75,
  standard: 1,
  premium: 1.6,
};

function normalizeLocation(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function roundCost(value: number): number {
  return Math.round(value);
}

function createExpenseEstimate(
  min: number,
  max: number
): TripExpenseEstimate {
  return {
    min: roundCost(min),
    max: roundCost(max),
    estimated: roundCost((min + max) / 2),
  };
}

function getDestinationMultiplier(
  destination: GeocodingCandidate
): {
  multiplier: number;
  pricingBasis: DestinationPricingBasis;
  pricingLocation: string;
} {
  const isCityLevel =
    destination.destinationType !== "state" &&
    destination.destinationType !== "region";

  const possibleCityNames = [
    destination.name,
    destination.city,
  ]
    .filter((value): value is string => Boolean(value))
    .map(normalizeLocation);

  if (isCityLevel) {
    for (const cityName of possibleCityNames) {
      const multiplier = cityMultipliers[cityName];

      if (multiplier !== undefined) {
        return {
          multiplier,
          pricingBasis: "city",
          pricingLocation: destination.name,
        };
      }
    }
  }

  const countryCode =
    destination.countryCode?.trim().toUpperCase() ?? "";

  return {
    multiplier: countryMultipliers[countryCode] ?? 1,
    pricingBasis: "country",
    pricingLocation: destination.country ?? "Country-level baseline",
  };
}

function validateRange(
  min: number,
  max: number,
  fieldName: string
): void {
  if (
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    min < 0 ||
    max < min
  ) {
    throw new Error(`Invalid ${fieldName} cost range.`);
  }
}

export function estimateTripCost(
  input: TripCostEstimatorInput
): TripCostEstimate {
  const {
    destination,
    travellers,
    numberOfDays,
    activityCostMin,
    activityCostMax,
  } = input;

  const currency = input.currency.trim().toUpperCase();

  if (!currency) {
    throw new Error("Currency is required.");
  }

  if (!Number.isInteger(travellers) || travellers < 1) {
    throw new Error("Traveller count must be a positive integer.");
  }

  if (!Number.isInteger(numberOfDays) || numberOfDays < 1) {
    throw new Error("Trip duration must be at least one day.");
  }

  validateRange(activityCostMin, activityCostMax, "activity");

  const baseProfile = currencyProfiles[currency];

  if (!baseProfile) {
    throw new Error(
      `No trip cost profile available for currency: ${currency}`
    );
  }

  const destinationPricing = getDestinationMultiplier(destination);

  const destinationMultiplier = destinationPricing.multiplier;
  const budgetMultiplier = budgetMultipliers[input.budgetLevel];

  if (budgetMultiplier === undefined) {
    throw new Error("Invalid budget level.");
  }

  const numberOfNights = Math.max(0, numberOfDays - 1);

  // Default assumption: two travellers share one room.
  const numberOfRooms = Math.ceil(travellers / 2);

  const accommodationMultiplier =
    destinationMultiplier * budgetMultiplier;

  const accommodation = createExpenseEstimate(
    baseProfile.accommodationPerRoomPerNight.min *
      numberOfRooms *
      numberOfNights *
      accommodationMultiplier,
    baseProfile.accommodationPerRoomPerNight.max *
      numberOfRooms *
      numberOfNights *
      accommodationMultiplier
  );

  const dailyGroupMultiplier =
    travellers * numberOfDays *
    destinationMultiplier *
    budgetMultiplier;

  const food = createExpenseEstimate(
    baseProfile.foodPerPersonPerDay.min * dailyGroupMultiplier,
    baseProfile.foodPerPersonPerDay.max * dailyGroupMultiplier
  );

  const localTransport = createExpenseEstimate(
    baseProfile.transportPerPersonPerDay.min *
      dailyGroupMultiplier,
    baseProfile.transportPerPersonPerDay.max *
      dailyGroupMultiplier
  );

  // Activity estimates already include the budget-level adjustment.
  // Apply only the destination multiplier here.
  const activities = createExpenseEstimate(
    activityCostMin * destinationMultiplier,
    activityCostMax * destinationMultiplier
  );

  const total = createExpenseEstimate(
    accommodation.min +
      food.min +
      localTransport.min +
      activities.min,
    accommodation.max +
      food.max +
      localTransport.max +
      activities.max
  );

  const perPerson = createExpenseEstimate(
    total.min / travellers,
    total.max / travellers
  );

  return {
    currency,
    destination: destination.locationLabel,
    pricingBasis: destinationPricing.pricingBasis,
    pricingLocation: destinationPricing.pricingLocation,

    travellers,
    numberOfDays,
    numberOfNights,
    numberOfRooms,

    accommodation,
    food,
    localTransport,
    activities,

    total,
    perPerson,

    assumptions: [
      "Two travellers per accommodation room; additional rooms are rounded up.",
      "Accommodation is calculated using the number of overnight stays.",
      "Food and local transport are estimated for each traveller per trip day.",
      "Activity costs are based on the existing activity estimator.",
      "Prices are indicative planning estimates, not live verified rates.",
    ],
  };
}
