
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import DayRoutine, { type RoutineItem } from "../components/DayRoutine";

type TripDetails = {
  destination: string;
  departureCity: string;
  departureDate: string;
  returnDate: string;
  travellers: string;
  budget: string;
  budgetLevel?: string;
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
  estimatedCostMin?: number;
  estimatedCostMax?: number;
  isCostEstimated?: boolean;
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
  estimatedActivityCostMin?: number;
  estimatedActivityCostMax?: number;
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
  routine?: { dayNumber: number; plan: RoutineItem[] }[];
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

    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(amount);
    } catch {
      return `${currency} ${Math.round(amount).toLocaleString("en-IN")}`;
    }
  };

  const formatCostRange = (
    min: number,
    max: number,
    currency: string
  ) => {
    return `${formatCurrency(min, currency)} – ${formatCurrency(max, currency)}`;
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

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#F8F5ED]">
        <Navbar />

        <section className="min-h-[75vh] flex flex-col items-center justify-center px-6 text-center">
          <div className="w-12 h-12 border-4 border-[#E8E0D2] border-t-[#183F32] rounded-full animate-spin mb-6" />

          <p className="text-base text-[#68766B]">
            Preparing your travel overview...
          </p>
        </section>
      </main>
    );
  }

  if (!trip) {
    return (
      <main className="min-h-screen bg-[#F8F5ED]">
        <Navbar />

        <section className="min-h-[75vh] flex flex-col items-center justify-center px-6 text-center">
          <p className="text-sm tracking-[4px] uppercase text-[#A18A5A] mb-4">
            Your journey awaits
          </p>

          <h1 className="text-4xl md:text-5xl font-serif text-[#183F32] mb-5">
            No Travel Plan Found
          </h1>

          <p className="text-base md:text-lg text-[#68766B] max-w-lg mb-8 leading-relaxed">
            You haven't created a travel plan yet. Let's start planning your
            next unforgettable adventure.
          </p>

          <Link
            href="/plan"
            className="bg-[#183F32] hover:bg-[#285743] text-[#F8F5ED] px-9 py-4 rounded-xl text-base font-medium transition"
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

  const hasActivityRange =
    isRuleBased &&
    generatedItinerary?.estimatedActivityCostMin !== undefined &&
    generatedItinerary?.estimatedActivityCostMax !== undefined;

  return (
    <main className="min-h-screen bg-[#F8F5ED]">
      <Navbar />

      {/* Page Heading */}
      <section className="max-w-6xl mx-auto px-6 pt-16 md:pt-20 pb-12">
        <p className="text-sm tracking-[4px] uppercase text-[#A18A5A] mb-4 font-medium">
          Your journey starts here
        </p>

        <h1 className="text-4xl md:text-6xl font-serif text-[#183F32] mb-6 leading-tight">
          Your Travel Overview
        </h1>

        <p className="text-base md:text-lg text-[#68766B] leading-relaxed">
          Here's a summary of your upcoming adventure to{" "}
          <span className="font-semibold text-[#183F32]">
            {trip.destination}
          </span>.
        </p>
      </section>

      {/* Trip Overview */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="bg-white rounded-3xl border border-[#E8E0D2] shadow-sm p-7 md:p-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-9">
            <div>
              <p className="text-sm text-[#A18A5A] uppercase tracking-widest mb-3 font-medium">
                Your destination
              </p>

              <h2 className="text-3xl md:text-4xl font-serif text-[#183F32]">
                {trip.destination}
              </h2>
            </div>

            <span className="bg-[#F1EDE3] text-[#183F32] px-6 py-3 rounded-full text-sm md:text-base font-medium w-fit">
              {travelStyles[trip.travelStyle] || trip.travelStyle}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-[#FCFBF8] border border-[#F0ECE3] rounded-2xl p-6">
              <p className="text-sm uppercase tracking-widest text-[#849087] mb-3">
                Departure from
              </p>
              <p className="text-lg md:text-xl font-semibold text-[#183F32]">
                {trip.departureCity}
              </p>
            </div>

            <div className="bg-[#FCFBF8] border border-[#F0ECE3] rounded-2xl p-6">
              <p className="text-sm uppercase tracking-widest text-[#849087] mb-3">
                Departure date
              </p>
              <p className="text-lg md:text-xl font-semibold text-[#183F32]">
                {formatDate(trip.departureDate)}
              </p>
            </div>

            <div className="bg-[#FCFBF8] border border-[#F0ECE3] rounded-2xl p-6">
              <p className="text-sm uppercase tracking-widest text-[#849087] mb-3">
                Return date
              </p>
              <p className="text-lg md:text-xl font-semibold text-[#183F32]">
                {formatDate(trip.returnDate)}
              </p>
            </div>

            <div className="bg-[#FCFBF8] border border-[#F0ECE3] rounded-2xl p-6">
              <p className="text-sm uppercase tracking-widest text-[#849087] mb-3">
                Travellers
              </p>
              <p className="text-lg md:text-xl font-semibold text-[#183F32]">
                {trip.travellers === "6"
                  ? "6+ Travellers"
                  : `${trip.travellers} Travellers`}
              </p>
            </div>

            <div className="bg-[#FCFBF8] border border-[#F0ECE3] rounded-2xl p-6">
              <p className="text-sm uppercase tracking-widest text-[#849087] mb-3">
                Estimated budget
              </p>
              <p className="text-lg md:text-xl font-semibold text-[#183F32]">
                {hasBudget
                  ? formatCurrency(budgetAmount)
                  : "Not specified"}
              </p>
            </div>

            <div className="bg-[#FCFBF8] border border-[#F0ECE3] rounded-2xl p-6">
              <p className="text-sm uppercase tracking-widest text-[#849087] mb-3">
                Trip duration
              </p>
              <p className="text-lg md:text-xl font-semibold text-[#183F32]">
                {days > 0
                  ? `${days} Days / ${nights} Nights`
                  : "Not available"}
              </p>
            </div>
          </div>

          {trip.preferences && (
            <div className="mt-9 border-t border-[#E8E0D2] pt-7">
              <p className="text-sm uppercase tracking-widest text-[#849087] mb-3 font-medium">
                Additional preferences
              </p>

              <p className="text-base text-[#68766B] leading-relaxed">
                {trip.preferences}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Day-Wise Itinerary */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="mb-10">
          <p className="text-sm tracking-[3px] uppercase text-[#A18A5A] mb-4 font-medium">
            Discover your adventure
          </p>

          <h2 className="text-3xl md:text-4xl font-serif text-[#183F32] leading-tight">
            Your Day-Wise Itinerary
          </h2>

          <p className="text-base md:text-lg text-[#68766B] mt-4 leading-relaxed">
            Your travel activities will be organised according to your
            destination, dates and preferences.
          </p>
        </div>

        {hasGeneratedItinerary && generatedItinerary ? (
          <>
            {/* Itinerary Generation Status */}
            <div className="bg-white rounded-3xl border border-[#E8E0D2] shadow-sm p-7 md:p-9 mb-7">
              <p className="text-sm uppercase tracking-widest text-[#A18A5A] mb-4 font-semibold">
                {isRuleBased
                  ? "Your rule-based travel plan"
                  : "Your AI-generated travel plan"}
              </p>

              <p className="text-base md:text-lg text-[#68766B] leading-relaxed">
                {generatedItinerary.tripSummary}
              </p>

              {isRuleBased ? (
                <div className="mt-6 space-y-5">
                  <div className="bg-[#FCFBF8] border border-[#F0ECE3] rounded-2xl p-5">
                    <p className="text-sm uppercase tracking-widest text-[#849087] mb-2">
                      Estimated activity cost · Entire group
                    </p>

                    {hasActivityRange ? (
                      <p className="text-2xl md:text-3xl font-serif text-[#183F32]">
                        {formatCostRange(
                          generatedItinerary.estimatedActivityCostMin!,
                          generatedItinerary.estimatedActivityCostMax!,
                          generatedItinerary.currency
                        )}
                      </p>
                    ) : (
                      <p className="text-lg text-[#68766B]">
                        Not available
                      </p>
                    )}

                    <p className="text-sm text-[#849087] mt-3">
                      Includes the estimated costs of scheduled activities
                      for all travellers.
                    </p>
                  </div>

                  <div className="text-base text-[#68766B]">
                    Provider-supplied price data:{" "}
                    <span className="font-semibold text-[#183F32]">
                      {(generatedItinerary.knownActivityCostTotal ?? 0) > 0
                        ? formatCurrency(
                            generatedItinerary.knownActivityCostTotal!,
                            generatedItinerary.currency
                          )
                        : "No prices supplied"}
                    </span>
                  </div>

                  <div className="text-base text-[#68766B]">
                    Activities without an estimate:{" "}
                    {generatedItinerary.unknownCostCount ?? 0}
                  </div>

                  <div className="text-base text-[#68766B]">
                    Unscheduled places:{" "}
                    {generatedItinerary.unscheduledPlaceCount ?? 0}
                  </div>

                  <p className="text-sm text-[#A18A5A] leading-relaxed bg-[#FCFBF8] rounded-xl p-4">
                    Activity costs are indicative estimates based on the
                    destination currency, activity category and selected
                    budget level. They are not verified live prices.
                    Accommodation, meals and transportation are not included
                    in this activity cost range.
                  </p>
                </div>
              ) : (
                <div className="mt-5 text-base text-[#183F32]">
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

            {/* Daily Itinerary Cards */}
            <div className="space-y-7">
              {generatedItinerary.days.map((day) => (
                <div
                  key={day.dayNumber}
                  className="bg-white rounded-3xl border border-[#E8E0D2] shadow-sm p-7 md:p-10 transition-shadow duration-300 hover:shadow-md"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-7">
                    <div className="w-16 h-16 rounded-2xl bg-[#183F32] text-[#F8F5ED] flex items-center justify-center font-serif text-3xl shrink-0 shadow-sm">
                      {day.dayNumber}
                    </div>

                    <div>
                      <p className="text-sm uppercase tracking-widest text-[#A18A5A] mb-2 font-medium">
                        Day {day.dayNumber} · {formatDate(day.date)}
                      </p>

                      <h3 className="text-2xl md:text-3xl font-serif text-[#183F32]">
                        {day.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-base md:text-lg text-[#68766B] leading-relaxed mb-8">
                    {day.description}
                  </p>
                  <DayRoutine
  plan={itineraryResponse?.routine?.find((r) => r.dayNumber === day.dayNumber)?.plan ?? []}
/>
                  <div className="border-t border-[#E8E0D2] pt-7">
                    <p className="text-sm uppercase tracking-widest text-[#A18A5A] mb-5 font-semibold">
                      Planned activities
                    </p>

                    {day.activities.length > 0 ? (
                      <div className="space-y-4">
                        {day.activities.map((activity, index) => (
                          <div
                            key={`${day.dayNumber}-${index}`}
                            className="bg-[#FCFBF8] border border-[#F0ECE3] rounded-2xl p-5 md:p-6 flex items-start gap-4 transition-colors duration-200 hover:border-[#D7B875]"
                          >
                            <span className="text-[#A18A5A] text-xl mt-0.5 shrink-0">
                              ✧
                            </span>

                            <div className="flex-1 min-w-0">
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <h4 className="text-lg md:text-xl font-semibold text-[#183F32]">
                                  {activity.name}
                                </h4>

                                <span className="text-sm text-[#A18A5A] uppercase tracking-wide font-semibold bg-[#F1EDE3] px-3 py-1.5 rounded-full w-fit">
                                  {activity.category}
                                </span>
                              </div>

                              <p className="text-base md:text-lg text-[#526257] mt-3 leading-relaxed">
                                {activity.description}
                              </p>

                              <div className="flex flex-wrap gap-x-7 gap-y-4 text-base text-[#526257] mt-6">
                                <span>
                                  <strong className="text-[#183F32] font-semibold">
                                    Location:
                                  </strong>{" "}
                                  {activity.location}
                                </span>

                                <span>
                                  <strong className="text-[#183F32] font-semibold">
                                    Timing:
                                  </strong>{" "}
                                  {activity.startTime ?? "Flexible timing"}
                                </span>

                                <span>
                                  <strong className="text-[#183F32] font-semibold">
                                    Duration:
                                  </strong>{" "}
                                  {activity.duration}
                                </span>
                              </div>

                              {/* Activity Cost Estimate */}
                              <div className="mt-5 border-t border-[#E8E0D2] pt-4">
                                <p className="text-sm uppercase tracking-widest text-[#849087] mb-3">
                                  Estimated cost per person
                                </p>

                                {activity.estimatedCostMin !== undefined &&
                                activity.estimatedCostMax !== undefined ? (
                                  <>
                                    <p className="text-lg font-semibold text-[#183F32]">
                                      {formatCostRange(
                                        activity.estimatedCostMin,
                                        activity.estimatedCostMax,
                                        generatedItinerary.currency
                                      )}
                                    </p>

                                    <div className="mt-3 bg-[#F1EDE3] rounded-xl p-3">
                                      <p className="text-xs uppercase tracking-wider text-[#849087] mb-1">
                                        Planning estimate · Per person
                                      </p>

                                      <p className="text-xl font-semibold text-[#183F32]">
                                        {formatCurrency(
                                          (activity.estimatedCostMin +
                                            activity.estimatedCostMax) /
                                            2,
                                          generatedItinerary.currency
                                        )}
                                      </p>
                                    </div>
                                  </>
                                ) : (
                                  <p className="text-lg font-semibold text-[#183F32]">
                                    {formatCurrency(
                                      activity.estimatedCost,
                                      generatedItinerary.currency
                                    )}
                                  </p>
                                )}

                                <p className="text-xs text-[#849087] mt-3">
                                  {activity.isCostEstimated === true
                                    ? "Indicative category-based estimate. Actual entry fees may vary."
                                    : activity.isCostEstimated === false
                                      ? "Price supplied by the place provider."
                                      : "AI-generated or previously available estimate."}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-base text-[#849087] bg-[#FCFBF8] rounded-xl p-5">
                        No activities could be scheduled for this day.
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-sm md:text-base text-[#849087] mt-8 text-center leading-relaxed max-w-3xl mx-auto">
              {isRuleBased
                ? "Places are sourced from OpenStreetMap. Their current availability, opening hours and visit conditions have not been independently verified. Cost ranges are indicative estimates. © OpenStreetMap contributors."
                : "AI-generated cost estimates are indicative and should be independently verified before booking."}
            </p>
          </>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E8E0D2] shadow-sm p-8 md:p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F1EDE3] flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl text-[#A18A5A]">✧</span>
            </div>

            <h3 className="text-2xl md:text-3xl font-serif text-[#183F32] mb-4">
              Your trip details are validated!
            </h3>

            <p className="text-base md:text-lg text-[#68766B] max-w-xl mx-auto leading-relaxed">
              {itineraryResponse?.message ||
                "Your trip information has been received successfully."}
            </p>

            <div className="mt-7 inline-flex items-center gap-3 bg-[#F1EDE3] text-[#183F32] px-6 py-3 rounded-full text-sm md:text-base font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A18A5A]" />
              {itineraryResponse?.mode === "validation_only"
                ? "Trip validation completed"
                : "Itinerary not available yet"}
            </div>

            <p className="text-sm md:text-base text-[#849087] mt-7 max-w-xl mx-auto leading-relaxed">
              Your trip information is ready. Once destination discovery and
              itinerary generation are connected, TripMind can organise
              suitable places into a day-wise travel plan.
            </p>
          </div>
        )}
      </section>

      {/* Budget Overview */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="bg-[#183F32] rounded-3xl p-8 md:p-12 text-[#F8F5ED] shadow-lg">
          <p className="text-sm tracking-[3px] uppercase text-[#D7B875] mb-4 font-medium">
            Travel smart
          </p>

          <h2 className="text-3xl md:text-4xl font-serif mb-5">
            Your Budget Overview
          </h2>

          {hasBudget ? (
            <>
              <div className="mb-10">
                <p className="text-base text-[#D4DDD5] mb-3">
                  Your planned trip budget
                </p>

                <p className="text-5xl md:text-6xl font-serif text-[#D7B875]">
                  {formatCurrency(budgetAmount)}
                </p>
              </div>

              <div className="space-y-7">
                {budgetBreakdown.map((item) => (
                  <div key={item.name}>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                      <div>
                        <p className="text-lg font-medium text-[#F8F5ED]">
                          {item.name}
                        </p>

                        <p className="text-sm text-[#D4DDD5] mt-1">
                          {item.percentage}% of total budget
                        </p>
                      </div>

                      <p className="text-lg font-semibold text-[#D7B875]">
                        {formatCurrency(item.amount)}
                      </p>
                    </div>

                    <div className="w-full bg-[#49675B] rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-[#D7B875] h-3 rounded-full transition-all duration-500"
                        style={{
                          width: `${item.percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#49675B] mt-10 pt-7">
                <p className="text-base text-[#D4DDD5] leading-relaxed">
                  This is an illustrative allocation of your entered budget,
                  not a calculated quotation. Actual accommodation, meals,
                  transport and activity expenses may differ. The activity
                  estimate above is calculated separately.
                </p>
              </div>
            </>
          ) : (
            <p className="text-base text-[#D4DDD5] leading-relaxed">
              You haven't specified a budget yet. You can add one while
              creating your travel plan to see an illustrative budget
              allocation.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
