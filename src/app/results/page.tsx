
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

type ItineraryDay = {
  day: number;
  date: string;
  title: string;
  description: string;
  activities: string[];
};

export default function ResultsPage() {
  const [trip, setTrip] = useState<TripDetails | null>(null);

  useEffect(() => {
    const savedTrip = sessionStorage.getItem("tripmindTrip");

    if (savedTrip) {
      try {
        setTrip(JSON.parse(savedTrip) as TripDetails);
      } catch {
        setTrip(null);
      }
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

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString("en-IN")}`;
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

  // Calculate trip duration.
  const getTripDuration = () => {
    if (!trip?.departureDate || !trip?.returnDate) {
      return { days: 0, nights: 0 };
    }

    const departure = new Date(`${trip.departureDate}T00:00:00`);
    const returning = new Date(`${trip.returnDate}T00:00:00`);

    const difference = returning.getTime() - departure.getTime();
    const nights = Math.round(
      difference / (1000 * 60 * 60 * 24)
    );

    return {
      days: nights + 1,
      nights,
    };
  };

  // Create the demonstration itinerary.
  const getItinerary = (): ItineraryDay[] => {
    if (!trip) return [];

    const { days } = getTripDuration();

    if (days <= 0 || days > 30) return [];

    const middleDayPlans = [
      {
        title: "Discover the Destination",
        description:
          "Spend the day exploring the destination and discovering its popular attractions.",
        activities: [
          "Explore popular sightseeing spots",
          "Enjoy the local surroundings",
          "Try a local restaurant or cafe",
        ],
      },
      {
        title: "Nature & Exploration",
        description:
          "Enjoy a day dedicated to exploring the natural beauty and surroundings of your destination.",
        activities: [
          "Explore scenic locations",
          "Enjoy outdoor activities",
          "Capture memorable travel photographs",
        ],
      },
      {
        title: "Local Culture & Experiences",
        description:
          "Discover the local lifestyle, culture and experiences of your destination.",
        activities: [
          "Visit local markets",
          "Explore cultural attractions",
          "Experience local food",
        ],
      },
      {
        title: "Relax & Enjoy",
        description:
          "Keep the day flexible and enjoy the destination at your own pace.",
        activities: [
          "Enjoy a relaxed morning",
          "Explore nearby attractions",
          "Spend time shopping or relaxing",
        ],
      },
    ];

    return Array.from({ length: days }, (_, index) => {
      const date = new Date(`${trip.departureDate}T00:00:00`);
      date.setDate(date.getDate() + index);

      const formattedDate = date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

      if (days === 1) {
        return {
          day: 1,
          date: formattedDate,
          title: "Explore Your Destination",
          description:
            "Enjoy a day discovering your destination before returning home.",
          activities: [
            "Explore nearby attractions",
            "Enjoy local food",
            "Capture memorable moments",
          ],
        };
      }

      if (index === 0) {
        return {
          day: index + 1,
          date: formattedDate,
          title: "Arrival & Local Exploration",
          description:
            `Arrive at ${trip.destination}, settle into your accommodation and get ready for your adventure.`,
          activities: [
            "Arrive and check in",
            "Explore nearby surroundings",
            "Enjoy a relaxed evening",
          ],
        };
      }

      if (index === days - 1) {
        return {
          day: index + 1,
          date: formattedDate,
          title: "Departure & Farewell",
          description:
            `Enjoy your final moments in ${trip.destination} before beginning your return journey.`,
          activities: [
            "Enjoy breakfast",
            "Complete check-out",
            "Begin your return journey",
          ],
        };
      }

      const plan = middleDayPlans[(index - 1) % middleDayPlans.length];

      return {
        day: index + 1,
        date: formattedDate,
        ...plan,
      };
    });
  };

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
  const itinerary = getItinerary();

  // Calculate the illustrative budget allocation.
  const budgetAmount = Number(trip.budget);

  const hasBudget =
    trip.budget.trim() !== "" &&
    Number.isFinite(budgetAmount) &&
    budgetAmount > 0;

  const accommodation = Math.round(budgetAmount * 0.4);
  const transportation = Math.round(budgetAmount * 0.25);
  const food = Math.round(budgetAmount * 0.2);
  const activities =
    budgetAmount - accommodation - transportation - food;

  const budgetBreakdown = hasBudget
    ? [
        {
          name: "Accommodation",
          percentage: 40,
          amount: accommodation,
        },
        {
          name: "Transportation",
          percentage: 25,
          amount: transportation,
        },
        {
          name: "Food & Dining",
          percentage: 20,
          amount: food,
        },
        {
          name: "Activities & Experiences",
          percentage: 15,
          amount: activities,
        },
      ]
    : [];

  return (
    <main className="min-h-screen bg-[#F8F5ED]">
      <Navbar />

      {/* Heading */}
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

      {/* Trip Summary */}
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
            A preview of how your {days}-day adventure could be organised.
          </p>
        </div>

        {itinerary.length > 0 ? (
          <div className="space-y-6">
            {itinerary.map((day) => (
              <div
                key={day.day}
                className="bg-white rounded-3xl border border-[#E8E0D2] shadow-sm p-7 md:p-9"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
                  <div className="w-14 h-14 rounded-2xl bg-[#183F32] text-[#F8F5ED] flex items-center justify-center font-serif text-2xl shrink-0">
                    {day.day}
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#A18A5A] mb-1">
                      Day {day.day} · {day.date}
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
                    Suggested activities
                  </p>

                  <div className="space-y-3">
                    {day.activities.map((activity, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 text-[#183F32]"
                      >
                        <span className="text-[#A18A5A] mt-1">✧</span>
                        <span>{activity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E8E0D2] p-8 text-center">
            <h3 className="text-2xl font-serif text-[#183F32] mb-3">
              Itinerary unavailable
            </h3>
            <p className="text-[#68766B]">
              Please create a valid travel plan with departure and return dates.
            </p>
          </div>
        )}

        <p className="text-xs text-[#849087] mt-6 text-center">
          This is a demonstration itinerary. Destination-specific AI
          recommendations will be added in a future update.
        </p>
      </section>

      {/* Dynamic Budget Overview */}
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
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#49675B] mt-8 pt-5">
                <p className="text-sm text-[#D4DDD5] leading-relaxed">
                  This is an illustrative budget allocation based on your
                  entered amount. Actual travel expenses may vary depending
                  on your destination, accommodation and activities.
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
