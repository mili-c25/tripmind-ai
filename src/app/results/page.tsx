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
  travelStyle: string;
  preferences: string;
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

const card = "bg-white rounded-3xl border border-[#E8E0D2] shadow-sm p-7 md:p-10";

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
      <main className="min-h-screen bg-[#F8F5ED]">
        <Navbar />
        <section className="min-h-[75vh] flex flex-col items-center justify-center px-6 text-center">
          {isLoading ? (
            <p className="text-[#68766B]">Preparing your travel overview...</p>
          ) : (
            <>
              <h1 className="text-4xl font-serif text-[#183F32] mb-6">No Travel Plan Found</h1>
              <Link href="/plan" className="bg-[#183F32] text-[#F8F5ED] px-9 py-4 rounded-xl">
                Start Planning
              </Link>
            </>
          )}
        </section>
      </main>
    );
  }

  const nights = Math.round(
    (new Date(trip.returnDate).getTime() - new Date(trip.departureDate).getTime()) / 86400000
  );
  const budget = Number(trip.budget);
  const hasBudget = Number.isFinite(budget) && budget > 0;
  const itinerary = response?.itinerary;
  const isRuleBased = response?.mode === "rule_based";

  const overview = [
    ["Departure from", trip.departureCity],
    ["Departure date", formatDate(trip.departureDate)],
    ["Return date", formatDate(trip.returnDate)],
    ["Travellers", trip.travellers === "6" ? "6+ Travellers" : `${trip.travellers} Travellers`],
    ["Estimated budget", hasBudget ? money(budget) : "Not specified"],
    ["Trip duration", `${nights + 1} Days / ${nights} Nights`],
  ];

  const breakdown = [
    ["Accommodation", 40],
    ["Transportation", 25],
    ["Food & Dining", 20],
    ["Activities & Experiences", 15],
  ] as const;

  return (
    <main className="min-h-screen bg-[#F8F5ED]">
      <Navbar />

      <section className="max-w-6xl mx-auto px-6 pt-16 pb-12">
        <p className="text-sm tracking-[4px] uppercase text-[#A18A5A] mb-4">Your journey starts here</p>
        <h1 className="text-4xl md:text-6xl font-serif text-[#183F32] mb-6">Your Travel Overview</h1>
        <p className="text-[#68766B]">
          Your upcoming adventure to{" "}
          <span className="font-semibold text-[#183F32]">{trip.destination}</span>.
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className={card}>
          <div className="flex flex-col md:flex-row md:justify-between gap-5 mb-9">
            <h2 className="text-3xl md:text-4xl font-serif text-[#183F32]">{trip.destination}</h2>
            <span className="bg-[#F1EDE3] text-[#183F32] px-6 py-3 rounded-full text-sm w-fit">
              {travelStyles[trip.travelStyle] || trip.travelStyle}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {overview.map(([label, value]) => (
              <div key={label} className="bg-[#FCFBF8] border border-[#F0ECE3] rounded-2xl p-6">
                <p className="text-sm uppercase tracking-widest text-[#849087] mb-3">{label}</p>
                <p className="text-lg font-semibold text-[#183F32]">{value}</p>
              </div>
            ))}
          </div>
          {trip.preferences && (
            <p className="mt-9 border-t border-[#E8E0D2] pt-7 text-[#68766B]">{trip.preferences}</p>
          )}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <h2 className="text-3xl md:text-4xl font-serif text-[#183F32] mb-8">Your Day-Wise Itinerary</h2>

        {itinerary ? (
          <div className="space-y-7">
            <div className={card}>
              <p className="text-[#68766B] leading-relaxed">{itinerary.tripSummary}</p>
              <p className="mt-5 text-[#183F32] font-semibold">
                {isRuleBased
                  ? `Estimated activity cost (group): ${money(itinerary.estimatedActivityCostMin ?? null, itinerary.currency)} – ${money(itinerary.estimatedActivityCostMax ?? null, itinerary.currency)}`
                  : `Estimated total cost: ${money(itinerary.totalEstimatedCost, itinerary.currency)}`}
              </p>
              <p className="text-sm text-[#849087] mt-2">
                Estimates only, not verified prices. Stay, meals and transport are not included in the activity cost.
              </p>
            </div>

            {itinerary.days.map((day) => {
              const plan = response?.routine?.find((r) => r.dayNumber === day.dayNumber)?.plan ?? [];
              const isFirst = day.dayNumber === 1;
              const isLast = day.dayNumber === itinerary.days.length;

              return (
                <div key={day.dayNumber} className={card}>
                  <p className="text-sm uppercase tracking-widest text-[#A18A5A] mb-2">
                    Day {day.dayNumber} · {formatDate(day.date)}
                  </p>
                  <h3 className="text-2xl md:text-3xl font-serif text-[#183F32] mb-6">{day.title}</h3>

                  {(isFirst || isLast) && (
                    <p className="mb-4 rounded-xl bg-[#F1EDE3] p-4 text-sm text-[#526257]">
                      {isFirst
                        ? "Arrival day: sightseeing starts about an hour after you arrive (8:00 AM assumed if left blank)."
                        : "Departure day: sightseeing ends about 2 hours before you leave (6:00 PM assumed if left blank)."}
                    </p>
                  )}

                  {!plan.some((p) => p.type === "visit") && (
                    <p className="mb-6 text-[#68766B]">No sightseeing is planned for this day.</p>
                  )}

                  <DayRoutine plan={plan} />
                </div>
              );
            })}

            <p className="text-sm text-[#849087] text-center">
              Place data © OpenStreetMap contributors, Powered by Geoapify. Check opening hours before visiting.
            </p>
          </div>
        ) : (
          <div className={card}>
            <p className="text-[#68766B]">{response?.message || "Itinerary not available yet."}</p>
          </div>
        )}
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="bg-[#183F32] rounded-3xl p-8 md:p-12 text-[#F8F5ED]">
          <h2 className="text-3xl font-serif mb-5">Your Budget Overview</h2>
          {hasBudget ? (
            <>
              <p className="text-5xl font-serif text-[#D7B875] mb-8">{money(budget)}</p>
              <div className="space-y-6">
                {breakdown.map(([name, percent]) => (
                  <div key={name}>
                    <div className="flex justify-between mb-2">
                      <span>{name} ({percent}%)</span>
                      <span className="text-[#D7B875]">{money((budget * percent) / 100)}</span>
                    </div>
                    <div className="h-3 rounded-full bg-[#49675B]">
                      <div className="h-3 rounded-full bg-[#D7B875]" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-sm text-[#D4DDD5]">
                This is an illustrative split of your budget, not a calculated quotation.
              </p>
            </>
          ) : (
            <p className="text-[#D4DDD5]">You haven&apos;t specified a budget.</p>
          )}
        </div>
      </section>
    </main>
  );
}