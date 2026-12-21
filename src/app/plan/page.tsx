
import Navbar from "../components/Navbar";

export default function PlanPage() {
  return (
    <main className="min-h-screen bg-[#F8F5ED]">
      <Navbar />

      {/* Page Heading */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-10 text-center">
        <p className="text-sm tracking-[4px] text-[#A18A5A] uppercase mb-4">
          Your journey begins here
        </p>

        <h1 className="text-4xl md:text-6xl font-serif text-[#183F32] mb-5">
          Plan Your Next Adventure
        </h1>

        <p className="text-[#68766B] text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          Tell us what you have in mind. Let TripMind AI help you
          create a journey filled with unforgettable experiences.
        </p>
      </section>

      {/* Planner Form */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="bg-white rounded-3xl shadow-sm border border-[#E8E0D2] p-8 md:p-12">

          <div className="mb-10">
            <h2 className="text-2xl font-serif text-[#183F32] mb-2">
              Let's design your journey
            </h2>

            <p className="text-sm text-[#849087]">
              Share a few details to get started.
            </p>
          </div>

          <form className="space-y-8">

            {/* Destination */}
            <div>
              <label className="block text-sm font-medium text-[#183F32] mb-3">
                Where would you like to go?
              </label>

              <input
                type="text"
                placeholder="Enter your dream destination..."
                className="w-full rounded-xl border border-[#E8E0D2] bg-[#FCFBF8] px-5 py-4 text-sm text-[#183F32] outline-none focus:border-[#A18A5A] transition"
              />
            </div>

            {/* Departure City */}
            <div>
              <label className="block text-sm font-medium text-[#183F32] mb-3">
                Where are you travelling from?
              </label>

              <input
                type="text"
                placeholder="Enter your departure city..."
                className="w-full rounded-xl border border-[#E8E0D2] bg-[#FCFBF8] px-5 py-4 text-sm text-[#183F32] outline-none focus:border-[#A18A5A] transition"
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#183F32] mb-3">
                  Departure Date
                </label>

                <input
                  type="date"
                  className="w-full rounded-xl border border-[#E8E0D2] bg-[#FCFBF8] px-5 py-4 text-sm text-[#68766B] outline-none focus:border-[#A18A5A] transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#183F32] mb-3">
                  Return Date
                </label>

                <input
                  type="date"
                  className="w-full rounded-xl border border-[#E8E0D2] bg-[#FCFBF8] px-5 py-4 text-sm text-[#68766B] outline-none focus:border-[#A18A5A] transition"
                />
              </div>
            </div>

            {/* Travellers and Budget */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#183F32] mb-3">
                  Number of Travellers
                </label>

                <select
                  defaultValue=""
                  className="w-full rounded-xl border border-[#E8E0D2] bg-[#FCFBF8] px-5 py-4 text-sm text-[#68766B] outline-none focus:border-[#A18A5A] transition"
                >
                  <option value="" disabled>
                    Select travellers
                  </option>
                  <option value="1">1 Traveller</option>
                  <option value="2">2 Travellers</option>
                  <option value="3">3 Travellers</option>
                  <option value="4">4 Travellers</option>
                  <option value="5">5 Travellers</option>
                  <option value="6">6+ Travellers</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#183F32] mb-3">
                  Estimated Budget (₹)
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 50000"
                  className="w-full rounded-xl border border-[#E8E0D2] bg-[#FCFBF8] px-5 py-4 text-sm text-[#183F32] outline-none focus:border-[#A18A5A] transition"
                />
              </div>
            </div>

            {/* Travel Style */}
            <div>
              <label className="block text-sm font-medium text-[#183F32] mb-3">
                What kind of experience are you looking for?
              </label>

              <select
                defaultValue=""
                className="w-full rounded-xl border border-[#E8E0D2] bg-[#FCFBF8] px-5 py-4 text-sm text-[#68766B] outline-none focus:border-[#A18A5A] transition"
              >
                <option value="" disabled>
                  Choose your travel style
                </option>
                <option value="adventure">Adventure & Exploration</option>
                <option value="relaxation">Relaxation & Leisure</option>
                <option value="culture">Culture & Heritage</option>
                <option value="nature">Nature & Wildlife</option>
                <option value="luxury">Luxury & Premium</option>
                <option value="food">Food & Culinary Experiences</option>
                <option value="mixed">A Little Bit of Everything</option>
              </select>
            </div>

            {/* Additional Preferences */}
            <div>
              <label className="block text-sm font-medium text-[#183F32] mb-3">
                Anything else we should know? (Optional)
              </label>

              <textarea
                rows={4}
                placeholder="Tell us about your preferences, interests or special requirements..."
                className="w-full rounded-xl border border-[#E8E0D2] bg-[#FCFBF8] px-5 py-4 text-sm text-[#183F32] outline-none focus:border-[#A18A5A] transition resize-none"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="button"
                className="w-full bg-[#183F32] hover:bg-[#285743] text-[#F8F5ED] py-4 rounded-xl text-base font-medium transition-all duration-300 hover:shadow-lg"
              >
                Create My Travel Plan
                <span className="ml-3 text-[#D7B875]">✧</span>
              </button>

              <p className="text-center text-xs text-[#929B91] mt-4">
                Your next unforgettable journey starts with one click.
              </p>
            </div>

          </form>
        </div>
      </section>
    </main>
  );
}
