
import {
  type ItinerarySchedule,
  type PlaceCandidate,
} from "./itinerary-engine";

import {
  estimateActivityCosts,
  type BudgetLevel,
} from "./activity-cost-estimator";

export type RuleBasedActivity = {
  name: string;
  category: PlaceCandidate["category"];
  location: string;
  description: string;
  startTime: null;
  duration: string;
  estimatedCost: number;
  estimatedCostMin: number;
  estimatedCostMax: number;
  isCostEstimated: boolean;
};

export type RuleBasedDay = {
  dayNumber: number;
  date: string;
  title: string;
  description: string;
  activities: RuleBasedActivity[];
};

export type RuleBasedItinerary = {
  destination: string;
  tripSummary: string;
  currency: string;
  totalEstimatedCost: null;
  knownActivityCostTotal: number;
  estimatedActivityCostMin: number;
  estimatedActivityCostMax: number;
  unknownCostCount: number;
  isCostEstimateComplete: boolean;
  unscheduledPlaceCount: number;
  days: RuleBasedDay[];
};

export function adaptScheduleToItinerary(
  schedule: ItinerarySchedule,
  destination: string,
  travellers: number,
  currency: string,
  budgetLevel: BudgetLevel = "standard"
): RuleBasedItinerary {
  const cleanDestination = destination.trim();
  const cleanCurrency = currency.trim();

  if (!cleanDestination) {
    throw new Error("Destination is required.");
  }

  if (!cleanCurrency) {
    throw new Error("Currency is required.");
  }

  if (!Number.isInteger(travellers) || travellers < 1) {
    throw new Error("Traveller count must be a positive integer.");
  }

  const scheduledPlaces = schedule.days.flatMap((day) =>
    day.activities.map((activity) => activity.place)
  );

  const activityEstimates = estimateActivityCosts(
    scheduledPlaces,
    cleanCurrency,
    budgetLevel
  );

  const estimatesByPlaceId = new Map(
    activityEstimates.map((estimate) => [
      estimate.placeId,
      estimate,
    ])
  );

  const days: RuleBasedDay[] = schedule.days.map((day) => ({
    dayNumber: day.dayNumber,
    date: day.date,
    title: `Day ${day.dayNumber} in ${cleanDestination}`,
    description:
      day.activities.length > 0
        ? `${day.activities.length} place(s) scheduled for this day.`
        : "No places could be scheduled for this day.",
    activities: day.activities.map((activity) => {
      const estimate = estimatesByPlaceId.get(activity.place.id);

      if (!estimate) {
        throw new Error(
          `Cost estimate missing for place: ${activity.place.name}`
        );
      }

      return {
        name: activity.place.name,
        category: activity.place.category,
        location: cleanDestination,
        description: `Explore this ${activity.place.category} spot during your visit.`,
        startTime: null,
        duration: `${activity.visitDurationMinutes} minutes`,
        estimatedCost: estimate.estimatedCostPerPerson,
        estimatedCostMin: estimate.minCostPerPerson,
        estimatedCostMax: estimate.maxCostPerPerson,
        isCostEstimated: estimate.isEstimated,
      };
    }),
  }));

  const estimatedActivityCostMin =
    activityEstimates.reduce(
      (total, estimate) => total + estimate.minCostPerPerson,
      0
    ) * travellers;

  const estimatedActivityCostMax =
    activityEstimates.reduce(
      (total, estimate) => total + estimate.maxCostPerPerson,
      0
    ) * travellers;

  const knownActivityCostTotal = activityEstimates
    .filter((estimate) => !estimate.isEstimated)
    .reduce(
      (total, estimate) =>
        total + estimate.estimatedCostPerPerson * travellers,
      0
    );

  return {
    destination: cleanDestination,
    tripSummary:
      `A ${days.length}-day rule-based itinerary for ${cleanDestination}, ` +
      `with ${scheduledPlaces.length} place(s) scheduled.`,
    currency: cleanCurrency,
    totalEstimatedCost: null,
    knownActivityCostTotal,
    estimatedActivityCostMin,
    estimatedActivityCostMax,
    unknownCostCount: 0,
    isCostEstimateComplete: true,
    unscheduledPlaceCount: schedule.unscheduledPlaces.length,
    days,
  };
}
