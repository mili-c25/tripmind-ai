import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

import { itinerarySchema } from "../../lib/itinerary-schema";
import { resolveDestinationCurrency } from "../../lib/destination-currency";
import { fetchVerifiedPlaces } from "../../lib/places-adapter";
import { buildRoutine, findHotel, toMinutes } from "../../lib/routine";
import { suggestMustSee } from "../../lib/must-see";
import { estimateFare } from "../../lib/fare";

import {
  generateTripDays,
  schedulePlacesAcrossDays,
  validatePlaceCandidates,
} from "../../lib/itinerary-engine";

import { adaptScheduleToItinerary } from "../../lib/itinerary-adapter";

import {
  isProviderError,
  logProviderError,
  providerErrorToResponse,
  logUnexpectedError,
} from "../../lib/provider-http";

type BudgetLevel = "budget" | "standard" | "premium";

type TripRequest = {
  destination: string;
  departureCity: string;
  departureDate: string;
  returnDate: string;
  travellers: number | string;
  budget: number | string;
  budgetLevel: string;
  travelStyle: string;
  preferences: string;
  arrivalTime?: string;
  departureTime?: string;
  hotel?: string;
};

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function getSchedulingPace(
  travelStyle: string
): "relaxed" | "balanced" | "packed" {
  const style = travelStyle.toLowerCase();

  if (style === "relaxation") {
    return "relaxed";
  }

  if (style === "adventure") {
    return "packed";
  }

  return "balanced";
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body.",
        },
        { status: 400 }
      );
    }

    const trip = body as TripRequest;

    const requiredStringFields = [
      "destination",
      "departureCity",
      "departureDate",
      "returnDate",
      "travelStyle",
      "budgetLevel",
    ] as const;

    for (const field of requiredStringFields) {
      if (
        typeof trip[field] !== "string" ||
        !trip[field].trim()
      ) {
        return NextResponse.json(
          {
            success: false,
            message: `${field} is required.`,
          },
          { status: 400 }
        );
      }
    }

    // Accept traveller count as either a number or a string.

    const travellersValue = Number(trip.travellers);

    if (
      !Number.isInteger(travellersValue) ||
      travellersValue < 1 ||
      travellersValue > 6
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Traveller count must be between 1 and 6.",
        },
        { status: 400 }
      );
    }

    // Accept budget as either a number or a string.

    if (
      typeof trip.budget !== "number" &&
      typeof trip.budget !== "string"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid budget.",
        },
        { status: 400 }
      );
    }

    const budgetValue = Number(trip.budget);

    if (
      !Number.isFinite(budgetValue) ||
      budgetValue <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Budget must be a positive number.",
        },
        { status: 400 }
      );
    }

    if (typeof trip.preferences !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid preferences.",
        },
        { status: 400 }
      );
    }

    const allowedBudgetLevels: BudgetLevel[] = [
      "budget",
      "standard",
      "premium",
    ];

    if (
      !allowedBudgetLevels.includes(
        trip.budgetLevel.trim() as BudgetLevel
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid budget level.",
        },
        { status: 400 }
      );
    }

    // Validate trip dates.

    if (
      !isValidDate(trip.departureDate) ||
      !isValidDate(trip.returnDate)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide valid trip dates.",
        },
        { status: 400 }
      );
    }

    const departure = new Date(
      `${trip.departureDate}T00:00:00.000Z`
    );

    const returnDate = new Date(
      `${trip.returnDate}T00:00:00.000Z`
    );

    if (returnDate <= departure) {
      return NextResponse.json(
        {
          success: false,
          message: "Return date must be after departure date.",
        },
        { status: 400 }
      );
    }

    const numberOfDays =
      Math.round(
        (returnDate.getTime() - departure.getTime()) /
          86400000
      ) + 1;

    if (numberOfDays > 30) {
      return NextResponse.json(
        {
          success: false,
          message:
            "For now, itineraries are limited to 30 days.",
        },
        { status: 400 }
      );
    }

    // Normalize request values before using them.

    const validatedTrip = {
      destination: trip.destination.trim(),
      departureCity: trip.departureCity.trim(),
      departureDate: trip.departureDate,
      returnDate: trip.returnDate,
      travellers: String(travellersValue),
      budget: String(budgetValue),
      budgetLevel: trip.budgetLevel.trim() as BudgetLevel,
      travelStyle: trip.travelStyle.trim(),
      preferences: trip.preferences.trim(),
    };

    // STEP 1: Resolve destination and currency.

    const destinationResult =
      await resolveDestinationCurrency(
        validatedTrip.destination
      );

    if (destinationResult.status === "ambiguous") {
      return NextResponse.json(
        {
          success: false,
          status: "ambiguous",
          message:
            "We found multiple places with this name. Please specify the state, region or country.",
          candidates: destinationResult.candidates,
        },
        { status: 422 }
      );
    }

    if (destinationResult.status === "not_found") {
      return NextResponse.json(
        {
          success: false,
          status: "not_found",
          message:
            "We could not identify this destination. Please check its spelling or add a country or region.",
        },
        { status: 404 }
      );
    }

    if (
      destinationResult.status === "currency_unavailable"
    ) {
      return NextResponse.json(
        {
          success: false,
          status: "currency_unavailable",
          message:
            "We identified the destination, but could not determine its default currency.",
          destination: destinationResult.destination,
        },
        { status: 422 }
      );
    }

    const destinationCurrency = destinationResult.currency;
    const resolvedDestination =
      destinationResult.destination;

    // DEVELOPMENT-ONLY VALIDATION MODE.

    if (
      process.env.NODE_ENV === "development" &&
      process.env.TRIPMIND_VALIDATION_ONLY === "true"
    ) {
      return NextResponse.json({
        success: true,
        mode: "validation_only",
        message:
          "Trip details validated and destination currency resolved. Generation was skipped.",
        numberOfDays,
        trip: validatedTrip,
        resolvedDestination,
        currency: destinationCurrency,
      });
    }

    // STEP 2: Discover real places.
    //
    // IMPORTANT:
    // Do not restrict destinations to OSM relations here.
    // The Overpass provider supports node, way and relation
    // destination queries. Let the provider handle the
    // resolved destination type.

    // Temporary list, only for testing Puri
console.time("Gemini");
const mustSee = await suggestMustSee(resolvedDestination.locationLabel);
console.timeEnd("Gemini");

const discoveredPlaces = await fetchVerifiedPlaces(
  resolvedDestination.locationLabel,
  mustSee
);

    // STEP 3: Validate discovered place candidates.

    const validationResult =
      validatePlaceCandidates(discoveredPlaces);

    const validPlaces = validationResult.validPlaces;

    // STEP 4: Generate trip days and schedule places.

    const tripDays = generateTripDays(
      validatedTrip.departureDate,
      validatedTrip.returnDate
    );

    const arrive = toMinutes(trip.arrivalTime, 480);
const depart = toMinutes(trip.departureTime, 1080);

const schedule = schedulePlacesAcrossDays(
  tripDays,
  validPlaces,
  {
    pace: getSchedulingPace(validatedTrip.travelStyle),
    arrivalDayMinutes: Math.max(0, Math.min(480, 1080 - Math.max(540, arrive + 60))),
    departureDayMinutes: Math.max(0, Math.min(480, depart - 660)),
  }
);

    // STEP 5: Convert schedule and estimate activity costs.

    const ruleBasedItinerary =
      adaptScheduleToItinerary(
        schedule,
        resolvedDestination.locationLabel,
        Number(validatedTrip.travellers),
        destinationCurrency,
        validatedTrip.budgetLevel
      );

      const hotel = await findHotel(trip.hotel, resolvedDestination.locationLabel);
      console.log("Hotel found:", hotel);
const routine = await buildRoutine(schedule, arrive, depart, hotel);
const fare = await estimateFare(validatedTrip.departureCity, resolvedDestination,
  validatedTrip.budgetLevel, travellersValue);
  console.log("Fare estimate:", fare, validatedTrip.departureCity);

    // STEP 6: Optional AI generation.
    // Rule-based generation remains the default.

    if (process.env.TRIPMIND_AI_ENABLED === "true") {
      const apiKey = process.env.OPENAI_API_KEY;

      if (!apiKey) {
        return NextResponse.json(
          {
            success: false,
            message:
              "OpenAI API key is not configured.",
          },
          { status: 500 }
        );
      }

      const openai = new OpenAI({ apiKey });

      const prompt = `
You are TripMind AI, an intelligent travel itinerary planner.

Create a practical, personalised, day-by-day travel itinerary.

TRIP DETAILS:

Destination: ${validatedTrip.destination}
Resolved destination: ${resolvedDestination.locationLabel}
Destination country: ${resolvedDestination.country}
Destination currency: ${destinationCurrency}
Departure city: ${validatedTrip.departureCity}
Departure date: ${validatedTrip.departureDate}
Return date: ${validatedTrip.returnDate}
Number of travellers: ${validatedTrip.travellers}
Total budget: ${validatedTrip.budget} ${destinationCurrency}
Budget level: ${validatedTrip.budgetLevel}
Travel style: ${validatedTrip.travelStyle}
Additional preferences: ${validatedTrip.preferences || "None"}

PLACES DISCOVERED FROM OPENSTREETMAP:

${validPlaces
  .map(
    (place) =>
      `- ${place.name} (${place.category}), ${place.location}`
  )
  .join("\n") || "No supported places were discovered."}

REQUIREMENTS:

1. Generate exactly ${numberOfDays} itinerary days.
2. Start on ${validatedTrip.departureDate} and end on ${validatedTrip.returnDate}.
3. Every day must have the correct sequential day number and date.
4. Prefer the discovered places listed above when relevant.
5. Do not claim that an attraction was discovered if it is not in the supplied list.
6. Avoid repeating attractions or activities across days.
7. Make each day's title and description meaningful and distinct.
8. Consider traveller count, total budget, budget level and travel style.
9. Suggest realistic activity times and durations.
10. All costs are estimates, not verified prices.
11. Activity estimatedCost must be an estimated cost per traveller.
12. totalEstimatedCost must represent the estimated total trip cost for the entire group.
13. Use ${destinationCurrency} for all monetary amounts.
14. The itinerary currency field must be exactly "${destinationCurrency}".
15. Do not claim that opening hours, availability or prices have been verified.
16. Make arrival and departure days practical when relevant.

Return only information that follows the required response schema.
`;

      const response = await openai.responses.create({
        model: "gpt-4o-mini",
        input: prompt,
        text: {
          format: {
            type: "json_schema",
            name: "trip_itinerary",
            strict: true,
            schema: itinerarySchema,
          },
        },
      });

      if (!response.output_text) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The AI did not return a complete itinerary.",
          },
          { status: 502 }
        );
      }

      const itinerary = JSON.parse(
        response.output_text
      );

      if (
        !Array.isArray(itinerary.days) ||
        itinerary.days.length !== numberOfDays
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The generated itinerary has an incorrect number of days.",
          },
          { status: 502 }
        );
      }

      if (itinerary.currency !== destinationCurrency) {
        return NextResponse.json(
          {
            success: false,
            message:
              "The generated itinerary used an incorrect destination currency.",
          },
          { status: 502 }
        );
      }

      for (
        let index = 0;
        index < itinerary.days.length;
        index++
      ) {
        const expectedDate = new Date(
          departure.getTime() + index * 86400000
        )
          .toISOString()
          .slice(0, 10);

        if (
          itinerary.days[index].dayNumber !== index + 1 ||
          itinerary.days[index].date !== expectedDate
        ) {
          return NextResponse.json(
            {
              success: false,
              message:
                "The generated itinerary contains incorrect day dates.",
            },
            { status: 502 }
          );
        }
      }

      return NextResponse.json({
        success: true,
        mode: "ai_generated",
        message:
          "AI itinerary generated successfully.",
        numberOfDays,
        trip: validatedTrip,
        resolvedDestination,
        currency: destinationCurrency,
        itinerary,
      });
    }

    // STEP 7: Return rule-based itinerary by default.

    return NextResponse.json({
      success: true,
      mode: "rule_based",
      message:
        validPlaces.length > 0
          ? "Your itinerary was generated using places discovered from OpenStreetMap."
          : "Your trip was validated, but no supported places were discovered for this destination.",
      numberOfDays,
      trip: validatedTrip,
      resolvedDestination,
      currency: destinationCurrency,
      itinerary: ruleBasedItinerary,
      routine,
      fare,
    });
  } catch (error) {
    if (isProviderError(error)) {
      logProviderError(error);

      const providerResponse =
        providerErrorToResponse(error);

      return NextResponse.json(
        providerResponse.body,
        { status: providerResponse.status }
      );
    }

    logUnexpectedError(
      "Itinerary generation error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to process the trip. Please try again.",
      },
      { status: 500 }
    );
  }
}