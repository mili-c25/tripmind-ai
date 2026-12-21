
import Navbar from "./components/Navbar";

export default function Home() {
  return (
    <main id="top" className="min-h-screen bg-[#F8F5ED]">

      {/* ================= 1. NAVBAR ================= */}
      <Navbar />


      {/* ================= 2. HERO SECTION ================= */}
      <section className="relative isolate overflow-hidden">

        {/* Decorative Background */}
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full border border-[#D7B875]/20 pointer-events-none" />

        <div className="absolute top-20 right-20 w-48 h-48 rounded-full bg-[#D7B875]/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-8 py-20 lg:py-28">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* Left Content */}
            <div className="space-y-8">

              <p className="text-sm tracking-[4px] uppercase text-[#A18A5A] font-medium">
                Your journey, thoughtfully planned
              </p>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif leading-tight text-[#183F32]">
                Discover the
                <br />
                world beyond
                <br />
                <span className="italic text-[#B18A48]">
                  ordinary.
                </span>
              </h1>

              <p className="text-lg leading-8 text-[#716F64] max-w-lg">
                Every journey tells a story. Let AI help you
                discover extraordinary destinations and create
                travel experiences that are uniquely yours.
              </p>

              <div className="flex flex-wrap gap-4">

                <a
                  href="/plan"
                  className="bg-[#183F32] text-white px-8 py-4 rounded-full hover:bg-[#285743] transition-all"
                >
                  Plan My Journey ↗
                </a>

                <a
                  href="/my-trips"
                  className="border border-[#183F32]/30 text-[#183F32] px-8 py-4 rounded-full hover:bg-[#183F32]/5 transition-all"
                >
                  Explore My Trips
                </a>

              </div>

              <p className="text-sm text-[#918875]">
                ✦ Smarter planning. More meaningful journeys.
              </p>

            </div>


            {/* Right Image */}
            <div className="relative">

              <div
                className="relative h-[450px] lg:h-[550px] rounded-[2rem] overflow-hidden shadow-2xl"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1200')",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#183F32]/50 via-transparent to-transparent" />

                {/* Gold Detail */}
                <div className="absolute top-6 right-6 w-12 h-12 rounded-full border border-white/50" />

              </div>


              {/* Featured Destination */}
              <div className="absolute bottom-6 left-6 right-6 bg-[#FFFEFA]/95 backdrop-blur-md rounded-2xl p-5 shadow-lg">

                <p className="text-xs tracking-widest text-[#A18A5A] uppercase">
                  Featured destination
                </p>

                <h3 className="text-2xl font-serif text-[#183F32] mt-2">
                  Santorini, Greece
                </h3>

                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[#B18A48]">⌖</span>

                  <p className="text-sm text-[#716F64]">
                    Aegean Sea · Mediterranean
                  </p>
                </div>

              </div>

            </div>

          </div>
        </div>
      </section>


      {/* ================= 3. DISCOVER DESTINATIONS ================= */}
      <section className="bg-[#F1EDE3] py-24">

        <div className="max-w-7xl mx-auto px-8">

          {/* Section Heading */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">

            <div>

              <p className="text-sm tracking-[4px] uppercase text-[#A18A5A] mb-4">
                Curated for curious souls
              </p>

              <h2 className="text-4xl md:text-5xl font-serif text-[#183F32]">
                Discover somewhere
                <span className="italic text-[#B18A48]">
                  {" "}beautiful.
                </span>
              </h2>

              <p className="text-[#716F64] mt-4 max-w-xl leading-7">
                From peaceful escapes to unforgettable adventures,
                find inspiration for your next journey.
              </p>

            </div>

            <a
              href="/plan"
              className="text-[#183F32] font-medium border-b border-[#B18A48] pb-2 w-fit hover:text-[#B18A48] transition"
            >
              Discover all destinations ↗
            </a>

          </div>


          {/* Destination Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {/* Amalfi Coast */}
            <div className="group cursor-pointer">

              <div className="relative h-[360px] rounded-2xl overflow-hidden">

                <img
                  src="https://ik.imagekit.io/wlqi3rbiw/9c8257c4-d20f-4725-8a2f-5c8c348b5947?tr=w-1920"
                  alt="Amalfi Coast, Italy"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#102C23]/80 via-transparent to-transparent" />

                <div className="absolute bottom-6 left-5 text-white">

                  <p className="text-xs tracking-widest uppercase text-[#E7C77B]">
                    Italy
                  </p>

                  <h3 className="text-2xl font-serif mt-2">
                    Amalfi Coast
                  </h3>

                  <p className="text-sm text-white/80 mt-2">
                    Coastal elegance & sunshine
                  </p>

                </div>
              </div>
            </div>


            {/* Kyoto */}
            <div className="group cursor-pointer">

              <div className="relative h-[360px] rounded-2xl overflow-hidden">

                <img
                  src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800"
                  alt="Kyoto, Japan"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#102C23]/80 via-transparent to-transparent" />

                <div className="absolute bottom-6 left-5 text-white">

                  <p className="text-xs tracking-widest uppercase text-[#E7C77B]">
                    Japan
                  </p>

                  <h3 className="text-2xl font-serif mt-2">
                    Kyoto
                  </h3>

                  <p className="text-sm text-white/80 mt-2">
                    Culture, calm & tradition
                  </p>

                </div>
              </div>
            </div>


            {/* Swiss Alps */}
            <div className="group cursor-pointer">

              <div className="relative h-[360px] rounded-2xl overflow-hidden">

                <img
                  src="https://images.unsplash.com/photo-1747170917266-213cc5af016a?auto=format&fit=crop&w=1200&q=80"
                  alt="Swiss Alps, Switzerland"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#102C23]/80 via-transparent to-transparent" />

                <div className="absolute bottom-6 left-5 text-white">

                  <p className="text-xs tracking-widest uppercase text-[#E7C77B]">
                    Switzerland
                  </p>

                  <h3 className="text-2xl font-serif mt-2">
                    Swiss Alps
                  </h3>

                  <p className="text-sm text-white/80 mt-2">
                    Mountains & peaceful escapes
                  </p>

                </div>
              </div>
            </div>


            {/* Bali */}
            <div className="group cursor-pointer">

              <div className="relative h-[360px] rounded-2xl overflow-hidden">

                <img
                  src="https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800"
                  alt="Bali, Indonesia"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#102C23]/80 via-transparent to-transparent" />

                <div className="absolute bottom-6 left-5 text-white">

                  <p className="text-xs tracking-widest uppercase text-[#E7C77B]">
                    Indonesia
                  </p>

                  <h3 className="text-2xl font-serif mt-2">
                    Bali
                  </h3>

                  <p className="text-sm text-white/80 mt-2">
                    Tropical beauty & relaxation
                  </p>

                </div>
              </div>
            </div>

          </div>

        </div>
      </section>


      {/* ================= 4. WHY TRIPMIND AI ================= */}
      <section className="bg-[#183F32] py-24">

        <div className="max-w-7xl mx-auto px-8">

          {/* Section Heading */}
          <div className="text-center max-w-2xl mx-auto mb-16">

            <p className="text-sm tracking-[4px] uppercase text-[#D7B875] mb-5">
              The TripMind experience
            </p>

            <h2 className="text-4xl md:text-5xl font-serif text-[#F8F5ED]">
              Travel planning,
              <span className="italic text-[#D7B875]">
                {" "}reimagined.
              </span>
            </h2>

            <p className="text-[#D8DDD5] mt-5 leading-7">
              Less time planning. More time experiencing.
              Discover a smarter, more personal way to travel.
            </p>

          </div>


          {/* Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

            {/* Feature 1 */}
            <div className="group border border-white/15 rounded-2xl p-7 hover:bg-white/5 hover:border-[#D7B875]/50 transition-all duration-300">

              <div className="w-12 h-12 rounded-xl bg-[#D7B875]/15 flex items-center justify-center text-[#D7B875] text-2xl mb-8">
                ✧
              </div>

              <h3 className="text-xl font-serif text-[#F8F5ED]">
                AI-powered itineraries
              </h3>

              <p className="text-sm text-[#D8DDD5]/75 mt-4 leading-7">
                Create personalised travel plans based on your
                interests, preferences and travel style.
              </p>

              <span className="block text-[#D7B875] mt-6 text-sm">
                Travel your way ↗
              </span>

            </div>


            {/* Feature 2 */}
            <div className="group border border-white/15 rounded-2xl p-7 hover:bg-white/5 hover:border-[#D7B875]/50 transition-all duration-300">

              <div className="w-12 h-12 rounded-xl bg-[#D7B875]/15 flex items-center justify-center text-[#D7B875] text-2xl mb-8">
                ₹
              </div>

              <h3 className="text-xl font-serif text-[#F8F5ED]">
                Smart budget planning
              </h3>

              <p className="text-sm text-[#D8DDD5]/75 mt-4 leading-7">
                Organise your travel expenses and discover
                experiences that suit your budget.
              </p>

              <span className="block text-[#D7B875] mt-6 text-sm">
                Spend wisely ↗
              </span>

            </div>


            {/* Feature 3 */}
            <div className="group border border-white/15 rounded-2xl p-7 hover:bg-white/5 hover:border-[#D7B875]/50 transition-all duration-300">

              <div className="w-12 h-12 rounded-xl bg-[#D7B875]/15 flex items-center justify-center text-[#D7B875] text-2xl mb-8">
                ⌖
              </div>

              <h3 className="text-xl font-serif text-[#F8F5ED]">
                Personalised discovery
              </h3>

              <p className="text-sm text-[#D8DDD5]/75 mt-4 leading-7">
                Explore destinations and experiences that match
                what you love.
              </p>

              <span className="block text-[#D7B875] mt-6 text-sm">
                Find inspiration ↗
              </span>

            </div>


            {/* Feature 4 */}
            <div className="group border border-white/15 rounded-2xl p-7 hover:bg-white/5 hover:border-[#D7B875]/50 transition-all duration-300">

              <div className="w-12 h-12 rounded-xl bg-[#D7B875]/15 flex items-center justify-center text-[#D7B875] text-2xl mb-8">
                ◷
              </div>

              <h3 className="text-xl font-serif text-[#F8F5ED]">
                Effortless planning
              </h3>

              <p className="text-sm text-[#D8DDD5]/75 mt-4 leading-7">
                Bring your travel ideas, schedules and plans
                together in one place.
              </p>

              <span className="block text-[#D7B875] mt-6 text-sm">
                Plan with ease ↗
              </span>

            </div>

          </div>

        </div>
      </section>


      {/* ================= 5. YOUR NEXT JOURNEY CTA ================= */}
      <section className="relative overflow-hidden py-28 px-6">

        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=2000&q=85')",
          }}
        />

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-[#102C23]/75" />

        {/* Decorative Gold Circle */}
        <div className="absolute top-12 right-16 w-40 h-40 rounded-full border border-[#D7B875]/30 pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">

          <p className="text-sm tracking-[5px] uppercase text-[#D7B875] mb-6">
            Your adventure begins here
          </p>

          <h2 className="text-4xl md:text-6xl lg:text-7xl font-serif leading-tight text-[#F8F5ED]">
            Your next story
            <br />
            starts <span className="italic text-[#D7B875]">here.</span>
          </h2>

          <p className="max-w-xl mx-auto mt-7 text-lg leading-8 text-white/80">
            Dream about somewhere beautiful.
            We'll help you turn that dream into a journey
            worth remembering.
          </p>

          <a
            href="/plan"
            className="inline-flex items-center gap-3 mt-10 px-9 py-4 rounded-full bg-[#D7B875] text-[#183F32] font-medium hover:bg-[#E8D09A] hover:scale-105 transition-all duration-300 shadow-xl"
          >
            Start Planning Your Journey
            <span>↗</span>
          </a>

          <p className="mt-7 text-sm text-white/60 tracking-wide">
            Thoughtful journeys. Extraordinary memories.
          </p>

        </div>

      </section>


      {/* ================= 6. PREMIUM FOOTER ================= */}
      <footer className="bg-[#102C23] text-[#F8F5ED]">

        <div className="max-w-7xl mx-auto px-8 pt-20 pb-10">

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-16">

            {/* Brand */}
            <div className="lg:col-span-2">

              <div className="flex items-center gap-3 mb-6">

                <div className="w-12 h-12 rounded-xl bg-[#183F32] border border-[#D7B875]/40 flex items-center justify-center text-[#D7B875] text-2xl">
                  ✧
                </div>

                <div>
                  <h2 className="text-2xl font-serif tracking-wide">
                    TRIPMIND
                  </h2>

                  <p className="text-[9px] tracking-[4px] text-[#D7B875]">
                    AI TRAVEL STUDIO
                  </p>
                </div>

              </div>

              <p className="max-w-sm text-sm leading-7 text-[#D8DDD5]/70">
                Thoughtfully designed journeys, powered by AI.
                Discover extraordinary destinations and create
                memories that last a lifetime.
              </p>

              <p className="mt-7 text-sm italic font-serif text-[#D7B875]">
                Travel beyond the ordinary.
              </p>

            </div>


            {/* Explore Links */}
            <div>

              <h3 className="text-sm tracking-[2px] uppercase text-[#D7B875] mb-7">
                Explore
              </h3>

              <ul className="space-y-4 text-sm text-[#D8DDD5]/75">

                <li>
                  <a
                    href="/"
                    className="hover:text-[#D7B875] transition"
                  >
                    Home
                  </a>
                </li>

                <li>
                  <a
                    href="/plan"
                    className="hover:text-[#D7B875] transition"
                  >
                    Plan Your Journey
                  </a>
                </li>

                <li>
                  <a
                    href="/my-trips"
                    className="hover:text-[#D7B875] transition"
                  >
                    My Trips
                  </a>
                </li>

              </ul>

            </div>


            {/* Discover */}
            <div>

              <h3 className="text-sm tracking-[2px] uppercase text-[#D7B875] mb-7">
                Discover
              </h3>

              <ul className="space-y-4 text-sm text-[#D8DDD5]/75">

                <li>Amalfi Coast, Italy</li>
                <li>Kyoto, Japan</li>
                <li>Swiss Alps, Switzerland</li>
                <li>Bali, Indonesia</li>

              </ul>

            </div>

          </div>


          {/* Footer Bottom */}
          <div className="border-t border-white/10 pt-8">

            <div className="flex flex-col md:flex-row items-center justify-between gap-5">

              <p className="text-xs text-[#D8DDD5]/50">
                © 2026 TripMind AI. All rights reserved.
              </p>

              <p className="text-sm font-serif italic text-[#D7B875]">
                Every journey begins with a dream. ✧
              </p>

              <a
                href="#top"
                className="text-xs text-[#D8DDD5]/70 hover:text-[#D7B875] transition"
              >
                Back to top ↑
              </a>

            </div>

          </div>

        </div>

      </footer>

    </main>
  );
}
