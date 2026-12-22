
import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { itinerarySchema } from "../../lib/itinerary-schema";

type TripRequest = {
  destination: string;
  departureCity: string;
  departureDate: string;
  returnDate: string;
  travellers: string;
  budget: string;
  travelStyle: string;
  preferences: string;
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

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const trip = body as TripRequest;

    const requiredFields = [
      "destination",
      "departureCity",
      "departureDate",
      "returnDate",
      "travellers",
      "travelStyle",
    ] as const;

    for (const field of requiredFields) {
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

    if (
      typeof trip.budget !== "string" ||
      typeof trip.preferences !== "string"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid budget or preferences.",
        },
        { status: 400 }
      );
    }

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

    if (!/^[1-6]$/.test(trip.travellers.trim())) {
      return NextResponse.json(
        {
          success: false,
          message: "Traveller count must be between 1 and 6.",
        },
        { status: 400 }
      );
    }

    if (trip.budget.trim()) {
      const budgetValue = Number(trip.budget);

      if (!Number.isFinite(budgetValue) || budgetValue <= 0) {
        return NextResponse.json(
          {
            success: false,
            message: "Budget must be a positive number.",
          },
          { status: 400 }
        );
      }
    }

    const numberOfDays =
      Math.round(
        (returnDate.getTime() - departure.getTime()) /
          (1000 * 60 * 60 * 24)
      ) + 1;

    if (numberOfDays > 30) {
      return NextResponse.json(
        {
          success: false,
          message: "For now, itineraries are limited to 30 days.",
        },
        { status: 400 }
      );
    }

    const validatedTrip = {
      destination: trip.destination.trim(),
      departureCity: trip.departureCity.trim(),
      departureDate: trip.departureDate,
      returnDate: trip.returnDate,
      travellers: trip.travellers.trim(),
      budget: trip.budget.trim(),
      travelStyle: trip.travelStyle.trim(),
      preferences: trip.preferences.trim(),
    };

    // DEVELOPMENT-ONLY VALIDATION MODE
    // This mode never sends a request to OpenAI.

    if (
      process.env.NODE_ENV === "development" &&
      process.env.TRIPMIND_VALIDATION_ONLY === "true"
    ) {
      return NextResponse.json({
        success: true,
        mode: "validation_only",
        message:
          "Trip details validated successfully. AI generation was skipped.",
        numberOfDays,
        trip: validatedTrip,
      });
    }

    // REAL AI GENERATION STARTS HERE

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          message: "OpenAI API key is not configured.",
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
Departure city: ${validatedTrip.departureCity}
Departure date: ${validatedTrip.departureDate}
Return date: ${validatedTrip.returnDate}
Number of travellers: ${validatedTrip.travellers}
Total budget: ${validatedTrip.budget || "Not specified"}
Travel style: ${validatedTrip.travelStyle}
Additional preferences: ${validatedTrip.preferences || "None"}

REQUIREMENTS:

1. Generate exactly ${numberOfDays} itinerary days.
2. Start on ${validatedTrip.departureDate} and end on ${validatedTrip.returnDate}.
3. Every day must have the correct sequential day number and date.
4. Make activities relevant to ${validatedTrip.destination}.
5. Avoid repeating the same attractions or activities across days.
6. Make each day's title and description meaningful and distinct.
7. Consider traveller count, budget and travel style.
8. Suggest realistic activity times and durations.
9. All costs are estimates, not verified prices.
10. Activity estimatedCost must be an estimated cost per traveller.
11. totalEstimatedCost must represent the estimated total trip cost
    for the entire group.
12. Use INR for Indian destinations and the appropriate local
    currency for other destinations.
13. Do not claim that opening hours, availability or prices have
    been verified.
14. Include practical activities rather than generic filler.
15. Make arrival and departure days practical when relevant.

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
          message: "The AI did not return a complete itinerary.",
        },
        { status: 502 }
      );
    }

    const itinerary = JSON.parse(response.output_text);

    if (
      !Array.isArray(itinerary.days) ||
      itinerary.days.length !== numberOfDays
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "The generated itinerary has an incorrect number of days.",
        },
        { status: 502 }
      );
    }

    for (let index = 0; index < itinerary.days.length; index++) {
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
            message: "The generated itinerary contains incorrect day dates.",
          },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      mode: "ai_generated",
      message: "AI itinerary generated successfully.",
      itinerary,
    });
  } catch (error) {
    console.error("Itinerary generation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to generate the itinerary. Please try again.",
      },
      { status: 500 }
    );
  }
}
