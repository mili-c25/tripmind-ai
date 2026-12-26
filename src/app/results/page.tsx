
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";

type TripDetails = {
  destination: string;
  departureCity: string;
  departureDate: string;
  returnDate: string;
  travellers: string;
  budget: string;
  travelStyle: string;
  preferences: string;
};

type ItineraryActivity = {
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
  description: string;
  startTime: string | null;
  duration: string;
  estimatedCost: number | null;
};

type ItineraryDay = {
  dayNumber: number;
  date: string;
  title: string;
  description: string;
  activities: ItineraryActivity[];
};

type GeneratedItinerary = {
  destination: string;
  tripSummary: string;
  currency: string;
  totalEstimatedCost: number | null;
  knownActivityCostTotal?: number;
  unknownCostCount?: number;
  isCostEstimateComplete?: boolean;
  unscheduledPlaceCount?: number;
  days: ItineraryDay[];
};

type ItineraryResponse = {
  mode: "validation_only" | "ai_generated" | "rule_based";
  message: string;
  numberOfDays: number | null;
  itinerary: GeneratedItinerary | null;
};

export default function ResultsPage() {
  const [trip, setTrip] = useState<TripDetails | null>(null);

  const [itineraryResponse, setItineraryResponse] =
    useState<ItineraryResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const savedTrip = sessionStorage.getItem("tripmindTrip");
      const savedItinerary = sessionStorage.getItem("tripmindItinerary");

      if (savedTrip) {
        setTrip(JSON.parse(savedTrip) as TripDetails);
      }

      if (savedItinerary) {
        setItineraryResponse(
          JSON.parse(savedItinerary) as ItineraryResponse
        );
      }
    } catch {
      setTrip(null);
      setItineraryResponse(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const formatDate = (date: string) => {
    if (!date) return "Not selected";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatCurrency = (
    amount: number | null,
    currency = "INR"
  ) => {
    if (amount === null || !Number.isFinite(amount)) {
      return "Not available";
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const travelStyles: Record<string, string> = {
    adventure: "Adventure & Exploration",
    relaxation: "Relaxation & Leisure",
    culture: "Culture & Heritage",
    nature: "Nature & Wildlife",
    luxury: "Luxury & Premium",
    food: "Food & Culinary Experiences",
    mixed: "A Little Bit of Everything",
  };

  const getTripDuration = () => {
    if (!trip?.departureDate || !trip?.returnDate) {
      return { days: 0, nights: 0 };
    }

    const departure = new Date(`${trip.departureDate}T00:00:00`);
    const returning = new Date(`${trip.returnDate}T00:00:00`);

    const difference = returning.getTime() - departure.getTime();
    const nights = Math.round(difference / (1000 * 60 * 60 * 24));

    return { days: nights + 1, nights };
  };

  // Wait until session storage has been read.
  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#F8F5ED]">
        <Navbar />

        <section className="min-h-[75vh] flex flex-col items-center justify-center px-6 text-center">
          <div className="w-10 h-10 border-4 border-[#E8E0D2] border-t-[#183F32] rounded-full animate-spin mb-5" />

          <p className="text-[#68766B]">
            Preparing your travel overview...
          </p>
        </section>
      </main>
    );
  }

  // Handle missing trip details.
  if (!trip) {
    return (
      <main className="min-h-screen bg-[#F8F5ED]">
        <Navbar />

        <section className="min-h-[75vh] flex flex-col items-center justify-center px-6 text-center">
          <p className="text-sm tracking-[4px] uppercase text-[#A18A5A] mb-4">
            Your journey awaits
          </p>

          <h1 className="text-4xl font-serif text-[#183F32] mb-4">
            No Travel Plan Found
          </h1>

          <p className="text-[#68766B] max-w-lg mb-8">
            You haven't created a travel plan yet. Let's start planning your
            next unforgettable adventure.
          </p>

          <Link
            href="/plan"
            className="bg-[#183F32] hover:bg-[#285743] text-[#F8F5ED] px-8 py-4 rounded-xl transition"
          >
            Start Planning
          </Link>
        </section>
      </main>
    );
  }

  const { days, nights } = getTripDuration();

  const budgetAmount = Number(trip.budget);

  const hasBudget =
    trip.budget.trim() !== "" &&
    Number.isFinite(budgetAmount) &&
    budgetAmount > 0;

  const accommodation = Math.round(budgetAmount * 0.4);
  const transportation = Math.round(budgetAmount * 0.25);
  const food = Math.round(budgetAmount * 0.2);

  const activitiesAmount =
    budgetAmount - accommodation - transportation - food;

  const budgetBreakdown = hasBudget
    ? [
        { name: "Accommodation", percentage: 40, amount: accommodation },
        { name: "Transportation", percentage: 25, amount: transportation },
        { name: "Food & Dining", percentage: 20, amount: food },
        {
          name: "Activities & Experiences",
          percentage: 15,
          amount: activitiesAmount,
        },
      ]
    : [];

  const hasGeneratedItinerary =
    (itineraryResponse?.mode === "ai_generated" ||
      itineraryResponse?.mode === "rule_based") &&
    itineraryResponse.itinerary !== null;

  const generatedItinerary = hasGeneratedItinerary
    ? itineraryResponse.itinerary
    : null;

  const isRuleBased = itineraryResponse?.mode === "rule_based";

  return (
    <main className="min-h-screen bg-[#F8F5ED]">
      <Navbar />

      {/* Page Heading */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-10">
        <p className="text-sm tracking-[4px] uppercase text-[#A18A5A] mb-4">
          Your journey starts here
        </p>

        <h1 className="text-4xl md:text-6xl font-serif text-[#183F32] mb-5">
          Your Travel Overview
        </h1>

        <p className="text-[#68766B] text-lg">
          Here's a summary of your upcoming adventure to{" "}
          <span className="font-semibold text-[#183F32]">
            {trip.destination}
          </span>.
        </p>
      </section>

      {/* Trip Overview */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="bg-white rounded-3xl border border-[#E8E0D2] shadow-sm p-8 md:p-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <p className="text-sm text-[#A18A5A] uppercase tracking-widest mb-2">
                Your destination
              </p>

              <h2 className="text-3xl md:text-4xl font-serif text-[#183F32]">
                {trip.destination}
              </h2>
            </div>

            <span className="bg-[#F1EDE3] text-[#183F32] px-5 py-3 rounded-full text-sm">
              {travelStyles[trip.travelStyle] || trip.travelStyle}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-[#FCFBF8] rounded-2xl p-5">
              <p className="text-xs uppercase tracking-widest text-[#849087] mb-2">
                Departure from
              </p>

              <p className="text-lg font-medium text-[#183F32]">
                {trip.departureCity}
              </p>
            </div>

            <div className="bg-[#FCFBF8] rounded-2xl p-5">
              <p className="text-xs uppercase tracking-widest text-[#849087] mb-2">
                Departure date
              </p>

              <p className="text-lg font-medium text-[#183F32]">
                {formatDate(trip.departureDate)}
              </p>
            </div>

            <div className="bg-[#FCFBF8] rounded-2xl p-5">
              <p className="text-xs uppercase tracking-widest text-[#849087] mb-2">
                Return date
              </p>

              <p className="text-lg font-medium text-[#183F32]">
                {formatDate(trip.returnDate)}
              </p>
            </div>

            <div className="bg-[#FCFBF8] rounded-2xl p-5">
              <p className="text-xs uppercase tracking-widest text-[#849087] mb-2">
                Travellers
              </p>

              <p className="text-lg font-medium text-[#183F32]">
                {trip.travellers === "6"
                  ? "6+ Travellers"
                  : `${trip.travellers} Travellers`}
              </p>
            </div>

            <div className="bg-[#FCFBF8] rounded-2xl p-5">
              <p className="text-xs uppercase tracking-widest text-[#849087] mb-2">
                Estimated budget
              </p>

              <p className="text-lg font-medium text-[#183F32]">
                {hasBudget
                  ? formatCurrency(budgetAmount)
                  : "Not specified"}
              </p>
            </div>

            <div className="bg-[#FCFBF8] rounded-2xl p-5">
              <p className="text-xs uppercase tracking-widest text-[#849087] mb-2">
                Trip duration
              </p>

              <p className="text-lg font-medium text-[#183F32]">
                {days > 0
                  ? `${days} Days / ${nights} Nights`
                  : "Not available"}
              </p>
            </div>
          </div>

          {trip.preferences && (
            <div className="mt-8 border-t border-[#E8E0D2] pt-6">
              <p className="text-xs uppercase tracking-widest text-[#849087] mb-3">
                Additional preferences
              </p>

              <p className="text-[#68766B] leading-relaxed">
                {trip.preferences}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Day-Wise Itinerary */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="mb-10">
          <p className="text-sm tracking-[3px] uppercase text-[#A18A5A] mb-3">
            Discover your adventure
          </p>

          <h2 className="text-3xl md:text-4xl font-serif text-[#183F32]">
            Your Day-Wise Itinerary
          </h2>

          <p className="text-[#68766B] mt-3">
            Your travel activities will be organised according to your
            destination, dates and preferences.
          </p>
        </div>

        {hasGeneratedItinerary && generatedItinerary ? (
          <>
            {/* Itinerary Generation Status */}
            <div className="bg-white rounded-3xl border border-[#E8E0D2] p-7 mb-6">
              <p className="text-xs uppercase tracking-widest text-[#A18A5A] mb-3">
                {isRuleBased
                  ? "Your rule-based travel plan"
                  : "Your AI-generated travel plan"}
              </p>

              <p className="text-[#68766B] leading-relaxed">
                {generatedItinerary.tripSummary}
              </p>

              {isRuleBased ? (
                <div className="mt-5 space-y-3">
                  <div className="text-sm text-[#183F32]">
                    Known activity costs for your group:{" "}
                    <span className="font-semibold">
                      {formatCurrency(
                        generatedItinerary.knownActivityCostTotal ?? 0,
                        generatedItinerary.currency
                      )}
                    </span>
                  </div>

                  <div className="text-sm text-[#68766B]">
                    Total trip cost: Not available
                  </div>

                  <div className="text-sm text-[#68766B]">
                    Activities with unknown costs:{" "}
                    {generatedItinerary.unknownCostCount ?? 0}
                  </div>

                  <div className="text-sm text-[#68766B]">
                    Unscheduled places:{" "}
                    {generatedItinerary.unscheduledPlaceCount ?? 0}
                  </div>

                  {!generatedItinerary.isCostEstimateComplete && (
                    <p className="text-xs text-[#A18A5A] leading-relaxed">
                      Some activity costs are unknown. Accommodation,
                      transportation, meals and other expenses are not
                      included in the known activity cost total.
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-4 text-sm text-[#183F32]">
                  Estimated total cost:{" "}
                  <span className="font-semibold">
                    {formatCurrency(
                      generatedItinerary.totalEstimatedCost,
                      generatedItinerary.currency
                    )}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {generatedItinerary.days.map((day) => (
                <div
                  key={day.dayNumber}
                  className="bg-white rounded-3xl border border-[#E8E0D2] shadow-sm p-7 md:p-9"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
                    <div className="w-14 h-14 rounded-2xl bg-[#183F32] text-[#F8F5ED] flex items-center justify-center font-serif text-2xl shrink-0">
                      {day.dayNumber}
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#A18A5A] mb-1">
                        Day {day.dayNumber} · {formatDate(day.date)}
                      </p>

                      <h3 className="text-2xl font-serif text-[#183F32]">
                        {day.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-[#68766B] leading-relaxed mb-6">
                    {day.description}
                  </p>

                  <div className="border-t border-[#E8E0D2] pt-5">
                    <p className="text-xs uppercase tracking-widest text-[#A18A5A] mb-4">
                      Planned activities
                    </p>

                    {day.activities.length > 0 ? (
                      <div className="space-y-5">
                        {day.activities.map((activity, index) => (
                          <div
                            key={`${day.dayNumber}-${index}`}
                            className="flex items-start gap-3"
                          >
                            <span className="text-[#A18A5A] mt-1">
                              ✧
                            </span>

                            <div className="flex-1">
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <h4 className="font-medium text-[#183F32]">
                                  {activity.name}
                                </h4>

                                <span className="text-xs text-[#A18A5A] uppercase">
                                  {activity.category}
                                </span>
                              </div>

                              <p className="text-sm text-[#68766B] mt-1">
                                {activity.description}
                              </p>

                              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#849087] mt-3">
                                <span>
                                  <strong>Location:</strong>{" "}
                                  {activity.location}
                                </span>

                                <span>
                                  <strong>Time:</strong>{" "}
                                  {activity.startTime ?? "Not scheduled"}
                                </span>

                                <span>
                                  <strong>Duration:</strong>{" "}
                                  {activity.duration}
                                </span>

                                <span>
                                  <strong>Estimated cost/person:</strong>{" "}
                                  {formatCurrency(
                                    activity.estimatedCost,
                                    generatedItinerary.currency
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#849087]">
                        No activities could be scheduled for this day.
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-[#849087] mt-6 text-center">
              {isRuleBased
                ? "Places are sourced from OpenStreetMap. Their current availability, opening hours and visit conditions have not been independently verified. © OpenStreetMap contributors."
                : "AI-generated cost estimates are indicative and should be independently verified before booking."}
            </p>
          </>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E8E0D2] shadow-sm p-8 md:p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F1EDE3] flex items-center justify-center mx-auto mb-5">
              <span className="text-3xl text-[#A18A5A]">✧</span>
            </div>

            <h3 className="text-2xl font-serif text-[#183F32] mb-3">
              Your trip details are validated!
            </h3>

            <p className="text-[#68766B] max-w-xl mx-auto leading-relaxed">
              {itineraryResponse?.message ||
                "Your trip information has been received successfully."}
            </p>

            <div className="mt-6 inline-flex items-center gap-2 bg-[#F1EDE3] text-[#183F32] px-5 py-3 rounded-full text-sm">
              <span className="w-2 h-2 rounded-full bg-[#A18A5A]" />
              {itineraryResponse?.mode === "validation_only"
                ? "Trip validation completed"
                : "Itinerary not available yet"}
            </div>

            <p className="text-sm text-[#849087] mt-6 max-w-xl mx-auto">
              Your trip information is ready. Once destination discovery and
              itinerary generation are connected, TripMind can organise
              suitable places into a day-wise travel plan.
            </p>
          </div>
        )}
      </section>

      {/* Budget Overview */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="bg-[#183F32] rounded-3xl p-8 md:p-10 text-[#F8F5ED]">
          <p className="text-sm tracking-[3px] uppercase text-[#D7B875] mb-3">
            Travel smart
          </p>

          <h2 className="text-3xl font-serif mb-4">
            Your Budget Overview
          </h2>

          {hasBudget ? (
            <>
              <div className="mb-8">
                <p className="text-sm text-[#D4DDD5] mb-2">
                  Your total estimated trip budget
                </p>

                <p className="text-4xl md:text-5xl font-serif text-[#D7B875]">
                  {formatCurrency(budgetAmount)}
                </p>
              </div>

              <div className="space-y-6">
                {budgetBreakdown.map((item) => (
                  <div key={item.name}>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                      <div>
                        <p className="font-medium text-[#F8F5ED]">
                          {item.name}
                        </p>

                        <p className="text-xs text-[#D4DDD5]">
                          {item.percentage}% of total budget
                        </p>
                      </div>

                      <p className="font-semibold text-[#D7B875]">
                        {formatCurrency(item.amount)}
                      </p>
                    </div>

                    <div className="w-full bg-[#49675B] rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-[#D7B875] h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${item.percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#49675B] mt-8 pt-5">
                <p className="text-sm text-[#D4DDD5] leading-relaxed">
                  This is an illustrative budget allocation based on your
                  entered amount. It is not a verified quotation. Actual
                  travel expenses may vary depending on your destination,
                  accommodation and activities.
                </p>
              </div>
            </>
          ) : (
            <p className="text-[#D4DDD5] leading-relaxed">
              You haven't specified a budget yet. You can add one while
              creating your travel plan to see an estimated budget allocation.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
