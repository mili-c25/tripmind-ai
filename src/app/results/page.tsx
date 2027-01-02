
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import DayRoutine, { type RoutineItem } from "../components/DayRoutine";
import BudgetCheck from "../components/BudgetCheck";

type TripDetails = {
  destination: string;
  departureCity: string;
  departureDate: string;
  returnDate: string;
  travellers: string;
  budget: string;
  travelStyle: string;
  preferences: string;
  budgetLevel?: string;
};

type Itinerary = {
  tripSummary: string;
  currency: string;
  totalEstimatedCost: number | null;
  estimatedActivityCostMin?: number;
  estimatedActivityCostMax?: number;
  days: { dayNumber: number; date: string; title: string }[];
};

type ItineraryResponse = {
  mode: "validation_only" | "ai_generated" | "rule_based";
  message: string;
  itinerary: Itinerary | null;
  routine?: { dayNumber: number; plan: RoutineItem[] }[];
  fare?: number;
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

const formatDate = (date: string) =>
  date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not selected";

const money = (amount: number | null, currency = "INR") =>
  amount === null || !Number.isFinite(amount)
    ? "Not available"
    : new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(amount);

const card =
  "rounded-3xl border border-[#E3E8DE] bg-white p-5 shadow-[0_8px_30px_rgba(24,63,50,0.05)] sm:p-7 md:p-9";

export default function ResultsPage() {
  const [trip, setTrip] = useState<TripDetails | null>(null);
  const [response, setResponse] = useState<ItineraryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const savedTrip = sessionStorage.getItem("tripmindTrip");
      const savedItinerary = sessionStorage.getItem("tripmindItinerary");

      if (savedTrip) setTrip(JSON.parse(savedTrip));
      if (savedItinerary) setResponse(JSON.parse(savedItinerary));
    } catch {
      setTrip(null);
      setResponse(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  if (isLoading || !trip) {
    return (
      <main className="min-h-screen bg-[#F8F7F0]">
        <Navbar />

        <section className="flex min-h-[75vh] flex-col items-center justify-center px-6 text-center">
          {isLoading ? (
            <>
              <div className="mb-5 h-12 w-12 animate-spin rounded-full border-4 border-[#DCE8D8] border-t-[#183F32]" />
              <p className="text-sm text-[#68786B]">
                Preparing your travel overview...
              </p>
            </>
          ) : (
            <>
              <span className="mb-5 text-5xl">✈</span>

              <h1 className="mb-4 font-serif text-3xl font-semibold text-[#183F32] sm:text-4xl">
                No Travel Plan Found
              </h1>

              <p className="mb-8 max-w-md text-sm leading-7 text-[#68786B]">
                It looks like you haven't created a travel plan yet.
                Let's start planning your next adventure!
              </p>

              <Link
                href="/plan"
                className="rounded-xl bg-[#183F32] px-8 py-4 font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#245642]"
              >
                Start Planning →
              </Link>
            </>
          )}
        </section>
      </main>
    );
  }

  const nights = Math.round(
    (new Date(trip.returnDate).getTime() -
      new Date(trip.departureDate).getTime()) /
      86400000
  );

  const budget = Number(trip.budget);
  const hasBudget = Number.isFinite(budget) && budget > 0;

  const itinerary = response?.itinerary;
  const isRuleBased = response?.mode === "rule_based";

  const overview = [
    ["Departure from", trip.departureCity],
    ["Departure date", formatDate(trip.departureDate)],
    ["Return date", formatDate(trip.returnDate)],
    [
      "Travellers",
      trip.travellers === "6"
        ? "6+ Travellers"
        : `${trip.travellers} Travellers`,
    ],
    ["Estimated budget", hasBudget ? money(budget) : "Not specified"],
    ["Trip duration", `${nights + 1} Days / ${nights} Nights`],
  ];

  return (
    <main className="min-h-screen bg-[#F8F7F0] text-[#183F32]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden px-5 pb-12 pt-14 sm:pt-20">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#DCE8D8]/60 blur-3xl" />

        <div className="pointer-events-none absolute -left-20 bottom-0 h-56 w-56 rounded-full bg-[#F2DFCA]/60 blur-3xl" />

        <div className="relative mx-auto max-w-6xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DCE4D7] bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[2px] text-[#55715E] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#C66B45]" />
            Your journey starts here
          </div>

          <h1 className="font-serif text-4xl font-semibold leading-tight text-[#183F32] sm:text-5xl md:text-6xl">
            Your Travel
            <span className="text-[#C66B45]"> Overview.</span>
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#68786B] sm:text-base">
            Your next adventure is taking shape. Here's everything
            you need to know about your journey to{" "}
            <span className="font-semibold text-[#183F32]">
              {trip.destination}
            </span>
            .
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-full border border-[#DCE4D7] bg-white px-4 py-2 text-xs font-medium text-[#55715E]">
              ✦ Personalised travel plan
            </span>

            <span className="rounded-full border border-[#DCE4D7] bg-white px-4 py-2 text-xs font-medium text-[#55715E]">
              ✦ Day-wise itinerary
            </span>

            <span className="rounded-full border border-[#DCE4D7] bg-white px-4 py-2 text-xs font-medium text-[#55715E]">
              ✦ Budget overview
            </span>
          </div>
        </div>
      </section>

      {/* TRIP OVERVIEW */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className={card}>
          <div className="mb-8 flex flex-col gap-5 border-b border-[#E8EDE5] pb-7 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[2px] text-[#C66B45]">
                Your destination
              </p>

              <h2 className="font-serif text-3xl font-semibold text-[#183F32] sm:text-4xl">
                {trip.destination}
              </h2>

              <p className="mt-2 text-sm text-[#89958B]">
                Starting from {trip.departureCity}
              </p>
            </div>

            <span className="w-fit rounded-full border border-[#DCE4D7] bg-[#EEF2E9] px-5 py-3 text-sm font-semibold text-[#355C43]">
              {travelStyles[trip.travelStyle] || trip.travelStyle}
            </span>
          </div>

          <div className="mb-6">
            <h3 className="font-serif text-xl font-semibold text-[#183F32]">
              Trip at a glance
            </h3>

            <p className="mt-1 text-sm text-[#89958B]">
              Your important travel details in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {overview.map(([label, value], index) => (
              <div
                key={label}
                className="rounded-2xl border border-[#E5E9DF] bg-[#F8F9F5] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#B9CCB9] hover:shadow-md"
              >
                <div className="mb-3 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#C66B45]" />
                  <p className="text-xs font-semibold uppercase tracking-[1.5px] text-[#89958B]">
                    {label}
                  </p>
                </div>

                <p className="break-words text-base font-semibold text-[#183F32] sm:text-lg">
                  {value}
                </p>
              </div>
            ))}
          </div>

          {trip.preferences && (
            <div className="mt-7 rounded-2xl border border-[#E8E2D3] bg-[#FBF7ED] p-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-[1.5px] text-[#A17D43]">
                Your preferences
              </p>

              <p className="text-sm leading-7 text-[#68786B]">
                {trip.preferences}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* DAY-WISE ITINERARY */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[2px] text-[#C66B45]">
            Explore your days
          </p>

          <h2 className="font-serif text-3xl font-semibold text-[#183F32] sm:text-4xl">
            Your Day-Wise Itinerary
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#68786B]">
            A closer look at your journey, with activities and
            daily plans organised for you.
          </p>
        </div>

        {itinerary ? (
          <div className="space-y-6">
            {/* ITINERARY SUMMARY */}
            <div className="overflow-hidden rounded-3xl border border-[#DCE6D9] bg-[#183F32] p-6 text-white shadow-lg sm:p-8">
              <p className="mb-3 text-xs font-bold uppercase tracking-[2px] text-[#E8C98A]">
                Your journey at a glance
              </p>

              <p className="text-sm leading-8 text-[#E7EEE7] sm:text-base">
                {itinerary.tripSummary}
              </p>

              <div className="mt-7 border-t border-white/15 pt-6">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[1.5px] text-[#E8C98A]">
                  {isRuleBased
                    ? "Estimated activity cost (group)"
                    : "Estimated total cost"}
                </p>

                <p className="font-serif text-2xl font-semibold text-white sm:text-3xl">
                  {isRuleBased
                    ? `${money(
                        itinerary.estimatedActivityCostMin ?? null,
                        itinerary.currency
                      )} – ${money(
                        itinerary.estimatedActivityCostMax ?? null,
                        itinerary.currency
                      )}`
                    : money(
                        itinerary.totalEstimatedCost,
                        itinerary.currency
                      )}
                </p>

                <p className="mt-3 text-xs leading-6 text-[#C8D6CA]">
                  Estimates only, not verified prices. Stay, meals and
                  transport are not included in the activity cost.
                </p>
              </div>
            </div>

            {/* INDIVIDUAL DAYS */}
            {itinerary.days.map((day) => {
              const plan =
                response?.routine?.find(
                  (r) => r.dayNumber === day.dayNumber
                )?.plan ?? [];

              const isFirst = day.dayNumber === 1;
              const isLast =
                day.dayNumber === itinerary.days.length;

              return (
                <div
                  key={day.dayNumber}
                  className="overflow-hidden rounded-3xl border border-[#E3E8DE] bg-white shadow-[0_8px_30px_rgba(24,63,50,0.05)]"
                >
                  {/* DAY HEADER */}
                  <div className="flex flex-col gap-4 border-b border-[#E8EDE5] bg-[#EEF2E9] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                    <div>
                      <p className="mb-2 text-xs font-bold uppercase tracking-[2px] text-[#C66B45]">
                        Day {day.dayNumber}
                      </p>

                      <h3 className="font-serif text-2xl font-semibold text-[#183F32] sm:text-3xl">
                        {day.title}
                      </h3>

                      <p className="mt-2 text-sm text-[#718074]">
                        {formatDate(day.date)}
                      </p>
                    </div>

                    <span className="w-fit rounded-full border border-[#D5E0D2] bg-white px-4 py-2 text-xs font-semibold text-[#55715E]">
                      {isFirst
                        ? "Arrival day"
                        : isLast
                          ? "Departure day"
                          : "Explore & discover"}
                    </span>
                  </div>

                  {/* DAY CONTENT */}
                  <div className="p-5 sm:p-7">
                    {(isFirst || isLast) && (
                      <div className="mb-6 rounded-2xl border border-[#E8E2D3] bg-[#FBF7ED] p-4">
                        <p className="text-sm leading-7 text-[#776A50]">
                          {isFirst
                            ? "Arrival day: sightseeing starts about an hour after you arrive (8:00 AM assumed if left blank)."
                            : "Departure day: sightseeing ends about 2 hours before you leave (6:00 PM assumed if left blank)."}
                        </p>
                      </div>
                    )}

                    {!plan.some((p) => p.type === "visit") && (
                      <p className="mb-6 rounded-xl bg-[#F8F9F5] p-4 text-sm text-[#718074]">
                        No sightseeing is planned for this day.
                      </p>
                    )}

                    <DayRoutine plan={plan} />
                  </div>
                </div>
              );
            })}

            {/* MAP ATTRIBUTION */}
            <div className="rounded-2xl border border-[#E5E9DF] bg-[#EEF2E9] p-4 text-center">
              <p className="text-xs leading-6 text-[#718074]">
                Place data © OpenStreetMap contributors, Powered by Geoapify.
                Check opening hours before visiting.
              </p>
            </div>
          </div>
        ) : (
          <div className={card}>
            <div className="mb-4 text-3xl">🧭</div>

            <h3 className="mb-2 font-serif text-xl font-semibold text-[#183F32]">
              Itinerary not available yet
            </h3>

            <p className="text-sm leading-7 text-[#718074]">
              {response?.message || "Itinerary not available yet."}
            </p>
          </div>
        )}
      </section>

      {/* BUDGET CHECK */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="mb-7">
          <p className="mb-2 text-xs font-bold uppercase tracking-[2px] text-[#C66B45]">
            Plan your spending
          </p>

          <h2 className="font-serif text-3xl font-semibold text-[#183F32] sm:text-4xl">
            Your Budget Overview
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#68786B]">
            Get a clearer picture of your estimated travel expenses.
          </p>
        </div>

        <BudgetCheck
          estimate={response?.fare ?? 0}
          budget={hasBudget ? budget : 0}
          level={trip.budgetLevel ?? "standard"}
          travellers={Number(trip.travellers)}
          nights={nights}
          km={(response?.routine ?? [])
            .flatMap((d) => d.plan)
            .reduce(
              (sum, p) => sum + (p.travel?.km ?? 0),
              0
            )}
          tickets={
            ((itinerary?.estimatedActivityCostMin ?? 0) +
              (itinerary?.estimatedActivityCostMax ?? 0)) /
            2
          }
        />
      </section>

      {/* BOTTOM CTA */}
      <section className="border-t border-[#E3E8DE] bg-[#EEF2E9] px-5 py-12">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[2px] text-[#C66B45]">
            Ready for another adventure?
          </p>

          <h2 className="font-serif text-3xl font-semibold text-[#183F32] sm:text-4xl">
            The world is waiting.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#718074]">
            Every destination has a story. Start planning your next
            unforgettable journey with TripMind AI.
          </p>

          <Link
            href="/plan"
            className="mt-7 inline-flex items-center gap-3 rounded-xl bg-[#183F32] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#183F32]/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#245642]"
          >
            Plan Another Trip
            <span className="text-lg text-[#E8C98A]">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
