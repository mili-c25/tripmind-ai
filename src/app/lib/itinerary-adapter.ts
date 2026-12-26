
import {
  calculateGroupActivityCost,
  type ItinerarySchedule,
  type PlaceCandidate,
} from "./itinerary-engine";

export type RuleBasedActivity = {
  name: string;
  category: PlaceCandidate["category"];
  location: string;
  description: string;
  startTime: null;
  duration: string;
  estimatedCost: number | null;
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
  unknownCostCount: number;
  isCostEstimateComplete: boolean;
  unscheduledPlaceCount: number;
  days: RuleBasedDay[];
};

export function adaptScheduleToItinerary(
  schedule: ItinerarySchedule,
  destination: string,
  travellers: number,
  currency: string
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

  const costEstimate = calculateGroupActivityCost(
    scheduledPlaces,
    travellers
  );

  const days: RuleBasedDay[] = schedule.days.map((day) => ({
    dayNumber: day.dayNumber,
    date: day.date,
    title: `Day ${day.dayNumber} in ${cleanDestination}`,
    description:
      day.activities.length > 0
        ? `${day.activities.length} place(s) scheduled for this day.`
        : "No places could be scheduled for this day.",
    activities: day.activities.map((activity) => ({
      name: activity.place.name,
      category: activity.place.category,
      location: activity.place.location,
      description:
        "Place listed in OpenStreetMap. Visit details and availability have not been independently verified.",
      startTime: null,
      duration: `${activity.visitDurationMinutes} minutes`,
      estimatedCost: activity.place.estimatedCostPerPerson,
    })),
  }));

  return {
    destination: cleanDestination,
    tripSummary:
      `A ${days.length}-day rule-based itinerary for ${cleanDestination}, ` +
      `with ${scheduledPlaces.length} place(s) scheduled.`,
    currency: cleanCurrency,
    totalEstimatedCost: null,
    knownActivityCostTotal: costEstimate.knownTotalCost,
    unknownCostCount: costEstimate.unknownCostCount,
    isCostEstimateComplete: costEstimate.isComplete,
    unscheduledPlaceCount: schedule.unscheduledPlaces.length,
    days,
  };
}
