
export type TripDay = {
  dayNumber: number;
  date: string;
  isArrivalDay: boolean;
  isDepartureDay: boolean;
};

export type PlaceCandidate = {
  id: string;
  name: string;
  category:
    | "sightseeing"
    | "adventure"
    | "food"
    | "culture"
    | "relaxation"
    | "shopping"
    | "transport"
    | "other";
  location: string;
  latitude: number | null;
  longitude: number | null;
  estimatedVisitDurationMinutes: number;
  estimatedCostPerPerson: number | null;
};

export type GroupCostEstimate = {
  knownTotalCost: number;
  unknownCostCount: number;
  unknownCostPlaceIds: string[];
  isComplete: boolean;
};

export type PlaceValidationError = {
  index: number;
  placeId?: string;
  message: string;
};

export type PlaceValidationResult = {
  validPlaces: PlaceCandidate[];
  errors: PlaceValidationError[];
};

export type SchedulePace = "relaxed" | "balanced" | "packed";

export type ScheduleOptions = {
  pace?: SchedulePace;
  arrivalDayMinutes?: number;
  departureDayMinutes?: number;
  dailyCapacityOverrides?: Record<number, number>;
};

export type ScheduledPlace = {
  place: PlaceCandidate;
  dayNumber: number;
  date: string;
  visitDurationMinutes: number;
};

export type UnscheduledPlace = {
  place: PlaceCandidate;
  reason: "does_not_fit" | "duplicate_id";
};

export type DaySchedule = {
  dayNumber: number;
  date: string;
  availableMinutes: number;
  usedMinutes: number;
  remainingMinutes: number;
  activities: ScheduledPlace[];
};

export type ItinerarySchedule = {
  pace: SchedulePace;
  days: DaySchedule[];
  unscheduledPlaces: UnscheduledPlace[];
};

const VALID_CATEGORIES = [
  "sightseeing",
  "adventure",
  "food",
  "culture",
  "relaxation",
  "shopping",
  "transport",
  "other",
] as const;

const PACE_CAPACITY: Record<SchedulePace, number> = {
  relaxed: 360,
  balanced: 480,
  packed: 600,
};

export function generateTripDays(
  departureDate: string,
  returnDate: string
): TripDay[] {
  const startDate = new Date(`${departureDate}T00:00:00.000Z`);
  const endDate = new Date(`${returnDate}T00:00:00.000Z`);

  const numberOfDays =
    Math.round(
      (endDate.getTime() - startDate.getTime()) /
        (1000 * 60 * 60 * 24)
    ) + 1;

  const days: TripDay[] = [];

  for (let index = 0; index < numberOfDays; index++) {
    const currentDate = new Date(
      startDate.getTime() + index * 86400000
    );

    days.push({
      dayNumber: index + 1,
      date: currentDate.toISOString().slice(0, 10),
      isArrivalDay: index === 0,
      isDepartureDay: index === numberOfDays - 1,
    });
  }

  return days;
}

export function calculateGroupActivityCost(
  places: PlaceCandidate[],
  travellers: number
): GroupCostEstimate {
  if (!Number.isInteger(travellers) || travellers < 1) {
    throw new Error("Traveller count must be a positive integer.");
  }

  let knownTotalCost = 0;
  const unknownCostPlaceIds: string[] = [];

  for (const place of places) {
    if (place.estimatedCostPerPerson === null) {
      unknownCostPlaceIds.push(place.id);
      continue;
    }

    if (
      !Number.isFinite(place.estimatedCostPerPerson) ||
      place.estimatedCostPerPerson < 0
    ) {
      throw new Error(
        `Invalid estimated cost for place: ${place.name}`
      );
    }

    knownTotalCost +=
      place.estimatedCostPerPerson * travellers;
  }

  return {
    knownTotalCost,
    unknownCostCount: unknownCostPlaceIds.length,
    unknownCostPlaceIds,
    isComplete: unknownCostPlaceIds.length === 0,
  };
}

export function validatePlaceCandidates(
  input: unknown
): PlaceValidationResult {
  const validPlaces: PlaceCandidate[] = [];
  const errors: PlaceValidationError[] = [];
  const seenIds = new Set<string>();

  if (!Array.isArray(input)) {
    return {
      validPlaces,
      errors: [
        {
          index: -1,
          message: "Place data must be an array.",
        },
      ],
    };
  }

  input.forEach((item: unknown, index: number) => {
    if (
      typeof item !== "object" ||
      item === null ||
      Array.isArray(item)
    ) {
      errors.push({
        index,
        message: "Place must be a valid object.",
      });
      return;
    }

    const place = item as Record<string, unknown>;

    const placeId =
      typeof place.id === "string" ? place.id.trim() : undefined;

    const addError = (message: string) => {
      errors.push({
        index,
        ...(placeId ? { placeId } : {}),
        message,
      });
    };

    if (!placeId) {
      addError("Place ID is required.");
      return;
    }

    if (seenIds.has(placeId)) {
      addError("Duplicate place ID.");
      return;
    }

    seenIds.add(placeId);

    if (
      typeof place.name !== "string" ||
      !place.name.trim()
    ) {
      addError("Place name is required.");
      return;
    }

    if (
      typeof place.location !== "string" ||
      !place.location.trim()
    ) {
      addError("Place location is required.");
      return;
    }

    if (
      typeof place.category !== "string" ||
      !VALID_CATEGORIES.includes(
        place.category as (typeof VALID_CATEGORIES)[number]
      )
    ) {
      addError("Invalid place category.");
      return;
    }

    if (
      !Number.isInteger(place.estimatedVisitDurationMinutes) ||
      (place.estimatedVisitDurationMinutes as number) <= 0
    ) {
      addError("Visit duration must be a positive integer.");
      return;
    }

    const latitude = place.latitude;
    const longitude = place.longitude;

    const coordinatesAreMissing =
      latitude === null && longitude === null;

    const coordinatesAreValid =
      typeof latitude === "number" &&
      typeof longitude === "number" &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180;

    if (!coordinatesAreMissing && !coordinatesAreValid) {
      addError(
        "Coordinates must both be null or valid latitude and longitude values."
      );
      return;
    }

    const cost = place.estimatedCostPerPerson;

    if (
      cost !== null &&
      (typeof cost !== "number" ||
        !Number.isFinite(cost) ||
        cost < 0)
    ) {
      addError("Estimated cost must be non-negative or null.");
      return;
    }

    validPlaces.push({
      id: placeId,
      name: place.name.trim(),
      category: place.category as PlaceCandidate["category"],
      location: place.location.trim(),
      latitude: latitude as number | null,
      longitude: longitude as number | null,
      estimatedVisitDurationMinutes:
        place.estimatedVisitDurationMinutes as number,
      estimatedCostPerPerson: cost as number | null,
    });
  });

  return {
    validPlaces,
    errors,
  };
}

export function schedulePlacesAcrossDays(
  tripDays: TripDay[],
  places: PlaceCandidate[],
  options: ScheduleOptions = {}
): ItinerarySchedule {
  const pace = options.pace ?? "relaxed";

  if (!(pace in PACE_CAPACITY)) {
    throw new Error("Invalid scheduling pace.");
  }

  const arrivalMinutes = options.arrivalDayMinutes ?? 240;
  const departureMinutes = options.departureDayMinutes ?? 240;

  const validateCapacity = (minutes: number) => {
    if (!Number.isInteger(minutes) || minutes < 0) {
      throw new Error(
        "Daily sightseeing capacity must be a non-negative integer."
      );
    }
  };

  validateCapacity(arrivalMinutes);
  validateCapacity(departureMinutes);

  for (const minutes of Object.values(
    options.dailyCapacityOverrides ?? {}
  )) {
    validateCapacity(minutes);
  }

  const days: DaySchedule[] = tripDays.map((day) => {
    let availableMinutes = PACE_CAPACITY[pace];

    if (day.isArrivalDay && day.isDepartureDay) {
      availableMinutes = Math.min(
        arrivalMinutes,
        departureMinutes
      );
    } else if (day.isArrivalDay) {
      availableMinutes = arrivalMinutes;
    } else if (day.isDepartureDay) {
      availableMinutes = departureMinutes;
    }

    const override =
      options.dailyCapacityOverrides?.[day.dayNumber];

    if (override !== undefined) {
      availableMinutes = override;
    }

    return {
      dayNumber: day.dayNumber,
      date: day.date,
      availableMinutes,
      usedMinutes: 0,
      remainingMinutes: availableMinutes,
      activities: [],
    };
  });

  const unscheduledPlaces: UnscheduledPlace[] = [];
  const scheduledIds = new Set<string>();

  for (const place of places) {
    if (scheduledIds.has(place.id)) {
      unscheduledPlaces.push({
        place,
        reason: "duplicate_id",
      });
      continue;
    }

    scheduledIds.add(place.id);

    let assigned = false;

    for (const day of days) {
      if (
        place.estimatedVisitDurationMinutes <=
        day.remainingMinutes
      ) {
        day.activities.push({
          place,
          dayNumber: day.dayNumber,
          date: day.date,
          visitDurationMinutes:
            place.estimatedVisitDurationMinutes,
        });

        day.usedMinutes +=
          place.estimatedVisitDurationMinutes;

        day.remainingMinutes =
          day.availableMinutes - day.usedMinutes;

        assigned = true;
        break;
      }
    }

    if (!assigned) {
      unscheduledPlaces.push({
        place,
        reason: "does_not_fit",
      });
    }
  }

  return {
    pace,
    days,
    unscheduledPlaces,
  };
}
