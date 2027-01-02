
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";

type TripFormData = {
  destination: string;
  departureCity: string;
  departureDate: string;
  returnDate: string;
  arrivalTime: string;
  departureTime: string;
  travellers: string;
  budget: string;
  budgetLevel: string;
  travelStyle: string;
  preferences: string;
  hotel: string;
};

const inputClass =
  "w-full rounded-xl border border-[#DDE4D9] bg-[#FAFBF7] px-4 py-3.5 text-sm text-[#183F32] placeholder:text-[#9AA69B] outline-none transition-all duration-200 hover:border-[#A8B9A9] focus:border-[#183F32] focus:bg-white focus:ring-4 focus:ring-[#183F32]/10";

const labelClass =
  "mb-2.5 block text-sm font-semibold text-[#254638]";

const sectionClass =
  "rounded-2xl border border-[#E5E9DF] bg-white p-5 sm:p-7";

export default function PlanPage() {
  const router = useRouter();

  const [formData, setFormData] = useState<TripFormData>({
    destination: "",
    departureCity: "",
    departureDate: "",
    returnDate: "",
    arrivalTime: "",
    departureTime: "",
    travellers: "",
    budget: "",
    budgetLevel: "",
    travelStyle: "",
    preferences: "",
    hotel: "",
  });

  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setErrors([]);
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const newErrors: string[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!formData.destination.trim())
      newErrors.push("Please enter your destination.");

    if (!formData.departureCity.trim())
      newErrors.push("Please enter your departure city.");

    if (!formData.departureDate)
      newErrors.push("Please select a departure date.");

    if (!formData.returnDate)
      newErrors.push("Please select a return date.");

    if (
      formData.departureDate &&
      new Date(`${formData.departureDate}T00:00:00`) < today
    ) {
      newErrors.push("Departure date cannot be in the past.");
    }

    if (
      formData.departureDate &&
      formData.returnDate &&
      formData.returnDate <= formData.departureDate
    ) {
      newErrors.push("Return date must be after the departure date.");
    }

    if (!formData.travellers)
      newErrors.push("Please select the number of travellers.");

    if (
      formData.budget &&
      (!Number.isFinite(Number(formData.budget)) ||
        Number(formData.budget) <= 0)
    ) {
      newErrors.push("Please enter a valid budget greater than zero.");
    }

    if (!["budget", "standard", "premium"].includes(formData.budgetLevel)) {
      newErrors.push("Please select your preferred budget level.");
    }

    if (!formData.travelStyle)
      newErrors.push("Please select your preferred travel style.");

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors([]);

    try {
      const response = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setErrors([
          result.message || "Something went wrong. Please try again.",
        ]);
        return;
      }

      sessionStorage.setItem("tripmindTrip", JSON.stringify(result.trip));

      sessionStorage.setItem(
        "tripmindItinerary",
        JSON.stringify({
          mode: result.mode,
          message: result.message,
          itinerary: result.itinerary ?? null,
          numberOfDays: result.numberOfDays ?? null,
          routine: result.routine ?? [],
          fare: result.fare ?? 0,
        })
      );

      router.push("/results");
    } catch {
      setErrors(["Unable to connect to the server. Please try again."]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F7F0] text-[#183F32]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden px-5 pb-12 pt-14 sm:pt-20">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#DCE8D8]/60 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-56 w-56 rounded-full bg-[#F2DFCA]/60 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DCE4D7] bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[2px] text-[#55715E] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#C66B45]" />
            Your journey begins here
          </div>

          <h1 className="font-serif text-4xl font-semibold leading-tight text-[#183F32] sm:text-5xl md:text-6xl">
            Every great trip
            <br />
            <span className="text-[#C66B45]">starts with a plan.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-[#68786B] sm:text-base">
            Tell us where you want to go and what you love.
            TripMind AI will help turn your travel ideas into
            a journey worth remembering.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-[#58715F] sm:text-sm">
            <span>✦ Personalised itinerary</span>
            <span>✦ Smart budget planning</span>
            <span>✦ Day-by-day schedule</span>
          </div>
        </div>
      </section>

      {/* FORM SECTION */}
      <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-[#E3E8DE] bg-white shadow-[0_20px_65px_rgba(24,63,50,0.08)]">

          <div className="border-b border-[#E8EDE5] bg-[#EEF2E9] px-6 py-7 sm:px-9">
            <p className="mb-2 text-xs font-bold uppercase tracking-[2px] text-[#C66B45]">
              Let's get started
            </p>

            <h2 className="font-serif text-2xl font-semibold text-[#183F32] sm:text-3xl">
              Design your journey
            </h2>

            <p className="mt-2 text-sm text-[#718074]">
              A few details will help us create your travel plan.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7 p-5 sm:p-9">

            {/* DESTINATION DETAILS */}
            <div className={sectionClass}>
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF0E7] font-serif text-lg font-bold text-[#183F32]">
                  01
                </span>
                <div>
                  <h3 className="font-serif text-xl font-semibold">
                    Destination details
                  </h3>
                  <p className="mt-1 text-xs text-[#849087]">
                    Where would you like your adventure to begin?
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label htmlFor="destination" className={labelClass}>
                    Where would you like to go?
                  </label>
                  <input
                    id="destination"
                    type="text"
                    name="destination"
                    value={formData.destination}
                    onChange={handleChange}
                    placeholder="e.g. Kyoto, Japan"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="departureCity" className={labelClass}>
                    Where are you travelling from?
                  </label>
                  <input
                    id="departureCity"
                    type="text"
                    name="departureCity"
                    value={formData.departureCity}
                    onChange={handleChange}
                    placeholder="Enter your departure city..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* DATES AND ACCOMMODATION */}
            <div className={sectionClass}>
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8EDE4] font-serif text-lg font-bold text-[#C66B45]">
                  02
                </span>
                <div>
                  <h3 className="font-serif text-xl font-semibold">
                    Dates & accommodation
                  </h3>
                  <p className="mt-1 text-xs text-[#849087]">
                    When are you going and where will you stay?
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="departureDate" className={labelClass}>
                    Departure date
                  </label>
                  <input
                    id="departureDate"
                    type="date"
                    name="departureDate"
                    value={formData.departureDate}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="returnDate" className={labelClass}>
                    Return date
                  </label>
                  <input
                    id="returnDate"
                    type="date"
                    name="returnDate"
                    value={formData.returnDate}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="hotel" className={labelClass}>
                  Hotel name or area
                  <span className="ml-2 text-xs font-normal text-[#9AA69B]">
                    Optional
                  </span>
                </label>
                <input
                  id="hotel"
                  type="text"
                  name="hotel"
                  value={formData.hotel}
                  onChange={handleChange}
                  placeholder="e.g. Swargadwar or your hotel name"
                  className={inputClass}
                />
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="arrivalTime" className={labelClass}>
                    Arrival time
                    <span className="ml-2 text-xs font-normal text-[#9AA69B]">
                      Optional
                    </span>
                  </label>
                  <input
                    id="arrivalTime"
                    type="time"
                    name="arrivalTime"
                    value={formData.arrivalTime}
                    onChange={handleChange}
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-[#89958B]">
                    On your first day
                  </p>
                </div>

                <div>
                  <label htmlFor="departureTime" className={labelClass}>
                    Leaving time
                    <span className="ml-2 text-xs font-normal text-[#9AA69B]">
                      Optional
                    </span>
                  </label>
                  <input
                    id="departureTime"
                    type="time"
                    name="departureTime"
                    value={formData.departureTime}
                    onChange={handleChange}
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-[#89958B]">
                    On your last day
                  </p>
                </div>
              </div>
            </div>

            {/* TRAVELLERS AND BUDGET */}
            <div className={sectionClass}>
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F0DE] font-serif text-lg font-bold text-[#987A39]">
                  03
                </span>
                <div>
                  <h3 className="font-serif text-xl font-semibold">
                    Travellers & budget
                  </h3>
                  <p className="mt-1 text-xs text-[#849087]">
                    Let's make the trip fit your group and spending plans.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="travellers" className={labelClass}>
                    Number of travellers
                  </label>
                  <select
                    id="travellers"
                    name="travellers"
                    value={formData.travellers}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="" disabled>Select travellers</option>
                    <option value="1">1 Traveller</option>
                    <option value="2">2 Travellers</option>
                    <option value="3">3 Travellers</option>
                    <option value="4">4 Travellers</option>
                    <option value="5">5 Travellers</option>
                    <option value="6">6+ Travellers</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="budget" className={labelClass}>
                    Estimated total budget
                  </label>
                  <input
                    id="budget"
                    type="number"
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    min="0"
                    placeholder="e.g. 50000"
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-[#89958B]">
                    Enter the amount in your destination's currency.
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="budgetLevel" className={labelClass}>
                  Your preferred budget level
                </label>
                <select
                  id="budgetLevel"
                  name="budgetLevel"
                  value={formData.budgetLevel}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="" disabled>Choose your budget level</option>
                  <option value="budget">
                    Budget - Economical stays and transport
                  </option>
                  <option value="standard">
                    Standard - Comfortable and balanced
                  </option>
                  <option value="premium">
                    Premium - Higher comfort and luxury
                  </option>
                </select>
                <p className="mt-2 text-xs text-[#89958B]">
                  This helps us estimate a realistic spending range for your trip.
                </p>
              </div>
            </div>

            {/* TRAVEL EXPERIENCE */}
            <div className={sectionClass}>
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF0E7] font-serif text-lg font-bold text-[#183F32]">
                  04
                </span>
                <div>
                  <h3 className="font-serif text-xl font-semibold">
                    Your travel experience
                  </h3>
                  <p className="mt-1 text-xs text-[#849087]">
                    What would make this journey special?
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="travelStyle" className={labelClass}>
                  What kind of experience are you looking for?
                </label>
                <select
                  id="travelStyle"
                  name="travelStyle"
                  value={formData.travelStyle}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="" disabled>Choose your travel style</option>
                  <option value="adventure">Adventure & Exploration</option>
                  <option value="relaxation">Relaxation & Leisure</option>
                  <option value="culture">Culture & Heritage</option>
                  <option value="nature">Nature & Wildlife</option>
                  <option value="luxury">Luxury & Premium</option>
                  <option value="food">Food & Culinary Experiences</option>
                  <option value="mixed">A Little Bit of Everything</option>
                </select>
              </div>

              <div className="mt-5">
                <label htmlFor="preferences" className={labelClass}>
                  Anything else we should know?
                  <span className="ml-2 text-xs font-normal text-[#9AA69B]">
                    Optional
                  </span>
                </label>
                <textarea
                  id="preferences"
                  name="preferences"
                  value={formData.preferences}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Tell us about your interests, favourite activities, food preferences or special requirements..."
                  className={`${inputClass} resize-none`}
                />
              </div>
            </div>

            {/* ERRORS */}
            {errors.length > 0 && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                <p className="mb-2 text-sm font-semibold text-red-700">
                  Please correct the following:
                </p>
                <ul className="list-disc space-y-1 pl-5">
                  {errors.map((error, index) => (
                    <li key={index} className="text-sm text-red-600">
                      {error}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* SUBMIT */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#183F32] px-6 py-4 text-base font-semibold text-white shadow-lg shadow-[#183F32]/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#245642] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? "Preparing Your Trip..."
                  : "Create My Travel Plan"}

                {!isSubmitting && (
                  <span className="text-xl text-[#E8C98A] transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                )}
              </button>

              <p className="mt-4 text-center text-xs text-[#89958B]">
                Your next unforgettable journey starts with one click.
              </p>
            </div>
          </form>
        </div>

        <div className="mt-8 text-center">
          <p className="font-serif text-lg italic text-[#55715E]">
            "Collect moments, not just destinations."
          </p>
          <p className="mt-2 text-xs tracking-wide text-[#9AA69B]">
            MADE FOR THE JOURNEY · POWERED BY TRIPMIND AI
          </p>
        </div>
      </section>
    </main>
  );
}
