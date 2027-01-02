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
  "w-full rounded-xl border border-[#F6D5C3] bg-[#FFF8F1] px-5 py-4 text-sm text-[#3D1F47] outline-none focus:border-[#C2410C] transition";
const labelClass = "block text-sm font-medium text-[#3D1F47] mb-3";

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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newErrors: string[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!formData.destination.trim()) newErrors.push("Please enter your destination.");
    if (!formData.departureCity.trim()) newErrors.push("Please enter your departure city.");
    if (!formData.departureDate) newErrors.push("Please select a departure date.");
    if (!formData.returnDate) newErrors.push("Please select a return date.");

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

    if (!formData.travellers) newErrors.push("Please select the number of travellers.");

    if (
      formData.budget &&
      (!Number.isFinite(Number(formData.budget)) || Number(formData.budget) <= 0)
    ) {
      newErrors.push("Please enter a valid budget greater than zero.");
    }

    if (!["budget", "standard", "premium"].includes(formData.budgetLevel)) {
      newErrors.push("Please select your preferred budget level.");
    }

    if (!formData.travelStyle) newErrors.push("Please select your preferred travel style.");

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
        setErrors([result.message || "Something went wrong. Please try again."]);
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
    <main className="min-h-screen bg-gradient-to-b from-[#FFE7C2] via-[#FFF8F1] to-[#FFE3D3]">
      <Navbar />

      <section className="max-w-5xl mx-auto px-6 pt-16 pb-10 text-center">
        <p className="text-sm tracking-[4px] text-[#C2410C] uppercase mb-4">
          Your journey begins here
        </p>
        <h1 className="text-4xl md:text-6xl font-serif text-[#3D1F47] mb-5">
          Plan Your Next Adventure
        </h1>
        <p className="text-[#6B5570] text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          Tell us what you have in mind. Let TripMind AI help you create a
          journey filled with unforgettable experiences.
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="rise bg-white rounded-3xl shadow-xl border border-[#F6D5C3] p-8 md:p-12">
          <div className="mb-10">
            <h2 className="text-2xl font-serif text-[#3D1F47] mb-2">
              Let&apos;s design your journey
            </h2>
            <p className="text-sm text-[#6B5570]">Share a few details to get started.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <label className={labelClass}>Where would you like to go?</label>
              <input type="text" name="destination" value={formData.destination}
                onChange={handleChange} placeholder="e.g. Jaipur, Rajasthan, India"
                className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Where are you travelling from?</label>
              <input type="text" name="departureCity" value={formData.departureCity}
                onChange={handleChange} placeholder="Enter your departure city..."
                className={inputClass} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Departure Date</label>
                <input type="date" name="departureDate" value={formData.departureDate}
                  onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Return Date</label>
                <input type="date" name="returnDate" value={formData.returnDate}
                  onChange={handleChange} className={inputClass} />
              </div>
            </div>

            <div>
  <label className={labelClass}>Hotel name or area (optional)</label>
  <input type="text" name="hotel" value={formData.hotel} onChange={handleChange}
    placeholder="e.g. Swargadwar" className={inputClass} />
</div> 

            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Arrival time on first day (optional)</label>
                <input type="time" name="arrivalTime" value={formData.arrivalTime}
                  onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Leaving time on last day (optional)</label>
                <input type="time" name="departureTime" value={formData.departureTime}
                  onChange={handleChange} className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Number of Travellers</label>
                <select name="travellers" value={formData.travellers}
                  onChange={handleChange} className={inputClass}>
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
                <label className={labelClass}>Estimated Budget (₹)</label>
                <input type="number" name="budget" value={formData.budget}
                  onChange={handleChange} min="0" placeholder="e.g. 50000"
                  className={inputClass} />
                <p className="text-xs text-[#6B5570] mt-2">
                  Enter the total budget for your group.
                </p>
              </div>
            </div>

            <div>
              <label className={labelClass}>What is your preferred budget level?</label>
              <select name="budgetLevel" value={formData.budgetLevel}
                onChange={handleChange} className={inputClass}>
                <option value="" disabled>Choose your budget level</option>
                <option value="budget">Budget - Economical stays and transport</option>
                <option value="standard">Standard - Comfortable and balanced</option>
                <option value="premium">Premium - Higher comfort and luxury</option>
              </select>
              <p className="text-xs text-[#6B5570] mt-2">
                This helps us estimate a realistic spending range for your trip.
              </p>
            </div>

            <div>
              <label className={labelClass}>What kind of experience are you looking for?</label>
              <select name="travelStyle" value={formData.travelStyle}
                onChange={handleChange} className={inputClass}>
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

            <div>
              <label className={labelClass}>Anything else we should know? (Optional)</label>
              <textarea name="preferences" value={formData.preferences}
                onChange={handleChange} rows={4}
                placeholder="Tell us about your preferences, interests or special requirements..."
                className={`${inputClass} resize-none`} />
            </div>

            {errors.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                <p className="text-sm font-semibold text-red-700 mb-2">
                  Please correct the following:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  {errors.map((error, index) => (
                    <li key={index} className="text-sm text-red-600">{error}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-4">
              <button type="submit" disabled={isSubmitting}
                className="w-full bg-[#3D1F47] hover:bg-[#5A2F66] disabled:opacity-60 disabled:cursor-not-allowed text-[#FFF8F1] py-4 rounded-xl text-base font-medium transition-all duration-300 hover:shadow-lg">
                {isSubmitting ? "Preparing Your Trip..." : "Create My Travel Plan"}
                {!isSubmitting && <span className="ml-3 text-[#FFB36B]">✧</span>}
              </button>
              <p className="text-center text-xs text-[#6B5570] mt-4">
                Your next unforgettable journey starts with one click.
              </p>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}