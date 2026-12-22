
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    // Validate request body structure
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

    const trip = body as Record<string, unknown>;

    const fields = [
      "destination",
      "departureCity",
      "departureDate",
      "returnDate",
      "travellers",
      "budget",
      "travelStyle",
      "preferences",
    ];

    // Validate field types
    for (const field of fields) {
      if (typeof trip[field] !== "string") {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid or missing field: ${field}`,
          },
          { status: 400 }
        );
      }
    }

    // Validate required text fields
    const requiredFields = [
      "destination",
      "departureCity",
      "departureDate",
      "returnDate",
      "travellers",
      "travelStyle",
    ];

    for (const field of requiredFields) {
      if (!(trip[field] as string).trim()) {
        return NextResponse.json(
          {
            success: false,
            message: `${field} is required.`,
          },
          { status: 400 }
        );
      }
    }

    // Validate date format and actual calendar dates
    const isValidDate = (value: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    };

    const departureDate = trip.departureDate as string;
    const returnDate = trip.returnDate as string;

    if (!isValidDate(departureDate)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid departure date.",
        },
        { status: 400 }
      );
    }

    if (!isValidDate(returnDate)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid return date.",
        },
        { status: 400 }
      );
    }

    const today = new Date().toISOString().slice(0, 10);

    if (departureDate < today) {
      return NextResponse.json(
        {
          success: false,
          message: "Departure date cannot be in the past.",
        },
        { status: 400 }
      );
    }

    if (returnDate <= departureDate) {
      return NextResponse.json(
        {
          success: false,
          message: "Return date must be after departure date.",
        },
        { status: 400 }
      );
    }

    // Validate traveller selection (6 means 6 or more)
    const travellers = trip.travellers as string;

    if (!/^[1-6]$/.test(travellers)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid number of travellers.",
        },
        { status: 400 }
      );
    }

    // Validate optional budget
    const budget = trip.budget as string;

    if (
      budget.trim() !== "" &&
      (!Number.isFinite(Number(budget)) ||
        Number(budget) <= 0)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Budget must be a valid number greater than zero.",
        },
        { status: 400 }
      );
    }

    // Prepare cleaned trip data
    const validatedTrip = {
      destination: (trip.destination as string).trim(),
      departureCity: (trip.departureCity as string).trim(),
      departureDate,
      returnDate,
      travellers,
      budget: budget.trim(),
      travelStyle: (trip.travelStyle as string).trim(),
      preferences: (trip.preferences as string).trim(),
    };

    return NextResponse.json({
      success: true,
      message: "Trip details validated successfully!",
      trip: validatedTrip,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid JSON request.",
      },
      { status: 400 }
    );
  }
}
