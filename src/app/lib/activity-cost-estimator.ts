
import type { PlaceCandidate } from "./itinerary-engine";

export type BudgetLevel = "budget" | "standard" | "premium";

type CostRange = {
  min: number;
  max: number;
};

type ActivityCostEstimate = {
  placeId: string;
  placeName: string;
  currency: string;
  minCostPerPerson: number;
  maxCostPerPerson: number;
  estimatedCostPerPerson: number;
  isEstimated: boolean;
  basis: "provider" | "category_estimate";
};

type CurrencyProfile = Record<PlaceCandidate["category"], CostRange>;

// Indicative per-person activity costs.
// These are configurable estimates, not live ticket prices.
const currencyProfiles: Record<string, CurrencyProfile> = {
  INR: {
    sightseeing: { min: 0, max: 300 },
    adventure: { min: 500, max: 2500 },
    food: { min: 150, max: 700 },
    culture: { min: 50, max: 500 },
    relaxation: { min: 0, max: 300 },
    shopping: { min: 200, max: 1500 },
    transport: { min: 50, max: 500 },
    other: { min: 100, max: 500 },
  },

  USD: {
    sightseeing: { min: 5, max: 25 },
    adventure: { min: 30, max: 150 },
    food: { min: 10, max: 45 },
    culture: { min: 10, max: 35 },
    relaxation: { min: 0, max: 20 },
    shopping: { min: 20, max: 100 },
    transport: { min: 5, max: 30 },
    other: { min: 10, max: 40 },
  },

  EUR: {
    sightseeing: { min: 5, max: 25 },
    adventure: { min: 30, max: 140 },
    food: { min: 10, max: 40 },
    culture: { min: 8, max: 30 },
    relaxation: { min: 0, max: 20 },
    shopping: { min: 20, max: 90 },
    transport: { min: 5, max: 25 },
    other: { min: 10, max: 35 },
  },

  GBP: {
    sightseeing: { min: 5, max: 20 },
    adventure: { min: 25, max: 120 },
    food: { min: 10, max: 35 },
    culture: { min: 8, max: 25 },
    relaxation: { min: 0, max: 15 },
    shopping: { min: 15, max: 80 },
    transport: { min: 5, max: 25 },
    other: { min: 10, max: 30 },
  },

  JPY: {
    sightseeing: { min: 500, max: 2500 },
    adventure: { min: 3000, max: 15000 },
    food: { min: 1000, max: 5000 },
    culture: { min: 500, max: 2000 },
    relaxation: { min: 0, max: 1500 },
    shopping: { min: 2000, max: 10000 },
    transport: { min: 300, max: 2000 },
    other: { min: 500, max: 2500 },
  },

  AED: {
    sightseeing: { min: 10, max: 60 },
    adventure: { min: 100, max: 500 },
    food: { min: 20, max: 100 },
    culture: { min: 10, max: 50 },
    relaxation: { min: 0, max: 40 },
    shopping: { min: 50, max: 250 },
    transport: { min: 10, max: 50 },
    other: { min: 15, max: 60 },
  },

  AUD: {
    sightseeing: { min: 5, max: 30 },
    adventure: { min: 40, max: 180 },
    food: { min: 15, max: 50 },
    culture: { min: 10, max: 35 },
    relaxation: { min: 0, max: 25 },
    shopping: { min: 25, max: 120 },
    transport: { min: 5, max: 35 },
    other: { min: 10, max: 40 },
  },

  CAD: {
    sightseeing: { min: 5, max: 25 },
    adventure: { min: 30, max: 150 },
    food: { min: 10, max: 45 },
    culture: { min: 8, max: 30 },
    relaxation: { min: 0, max: 20 },
    shopping: { min: 20, max: 100 },
    transport: { min: 5, max: 30 },
    other: { min: 10, max: 35 },
  },

  SGD: {
    sightseeing: { min: 5, max: 25 },
    adventure: { min: 30, max: 150 },
    food: { min: 8, max: 35 },
    culture: { min: 5, max: 25 },
    relaxation: { min: 0, max: 20 },
    shopping: { min: 20, max: 100 },
    transport: { min: 2, max: 20 },
    other: { min: 5, max: 30 },
  },

  THB: {
    sightseeing: { min: 50, max: 500 },
    adventure: { min: 500, max: 3000 },
    food: { min: 50, max: 500 },
    culture: { min: 50, max: 300 },
    relaxation: { min: 0, max: 300 },
    shopping: { min: 200, max: 1500 },
    transport: { min: 30, max: 300 },
    other: { min: 50, max: 500 },
  },
};

const budgetMultipliers: Record<BudgetLevel, number> = {
  budget: 0.75,
  standard: 1,
  premium: 1.6,
};

function roundCost(value: number): number {
  return Math.round(value);
}

export function estimateActivityCost(
  place: PlaceCandidate,
  currency: string,
  budgetLevel: BudgetLevel = "standard"
): ActivityCostEstimate {
  const cleanCurrency = currency.trim().toUpperCase();

  // Use an actual provider cost whenever one is available.
  if (place.estimatedCostPerPerson !== null) {
    const actualCost = place.estimatedCostPerPerson;

    if (!Number.isFinite(actualCost) || actualCost < 0) {
      throw new Error(`Invalid cost for place: ${place.name}`);
    }

    return {
      placeId: place.id,
      placeName: place.name,
      currency: cleanCurrency,
      minCostPerPerson: actualCost,
      maxCostPerPerson: actualCost,
      estimatedCostPerPerson: actualCost,
      isEstimated: false,
      basis: "provider",
    };
  }

  const profile = currencyProfiles[cleanCurrency];

  // Do not invent a price when the currency is unsupported.
  if (!profile) {
    throw new Error(
      `No activity cost profile available for currency: ${cleanCurrency}`
    );
  }

  const baseRange = profile[place.category];
  const multiplier = budgetMultipliers[budgetLevel];

  const minCost = roundCost(baseRange.min * multiplier);
  const maxCost = roundCost(baseRange.max * multiplier);

  return {
    placeId: place.id,
    placeName: place.name,
    currency: cleanCurrency,
    minCostPerPerson: minCost,
    maxCostPerPerson: maxCost,
    estimatedCostPerPerson: roundCost((minCost + maxCost) / 2),
    isEstimated: true,
    basis: "category_estimate",
  };
}

export function estimateActivityCosts(
  places: PlaceCandidate[],
  currency: string,
  budgetLevel: BudgetLevel = "standard"
): ActivityCostEstimate[] {
  return places.map((place) =>
    estimateActivityCost(place, currency, budgetLevel)
  );
}
