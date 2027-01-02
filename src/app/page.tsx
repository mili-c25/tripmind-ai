
import Link from "next/link";
import Navbar from "./components/Navbar";

const destinations = [
  {
    name: "Amalfi Coast",
    country: "ITALY",
    description: "Coastal elegance & sunshine",
    image:
      "https://ik.imagekit.io/wlqi3rbiw/9c8257c4-d20f-4725-8a2f-5c8c348b5947?tr=w-1920",
  },
  {
    name: "Kyoto",
    country: "JAPAN",
    description: "Culture, calm & tradition",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800",
  },
  {
    name: "Swiss Alps",
    country: "SWITZERLAND",
    description: "Mountains & peaceful escapes",
    image:
      "https://images.unsplash.com/photo-1747170917266-213cc5af016a?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Bali",
    country: "INDONESIA",
    description: "Tropical beauty & relaxation",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800",
  },
];

const features = [
  {
    icon: "✧",
    title: "AI-powered itineraries",
    description:
      "Create personalised travel plans based on your interests, preferences and travel style.",
    accent: "bg-[#E9DED0]",
  },
  {
    icon: "₹",
    title: "Smart budget planning",
    description:
      "Organise your travel expenses and discover experiences that suit your budget.",
    accent: "bg-[#DDE8DD]",
  },
  {
    icon: "⌖",
    title: "Personalised discovery",
    description:
      "Explore destinations and experiences that match what you love.",
    accent: "bg-[#F2DFD3]",
  },
  {
    icon: "◷",
    title: "Effortless planning",
    description:
      "Bring your travel ideas, schedules and plans together in one place.",
    accent: "bg-[#E9E3CC]",
  },
];

export default function Home() {
  return (
    <main id="top" className="min-h-screen bg-[#FFF9F0] text-[#183F32]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#FFF9F0]">
        <div className="absolute -top-32 -right-20 w-96 h-96 rounded-full bg-[#E9DED0]/60 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[#DDE8DD]/70 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-6 md:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div className="space-y-7">
              <div className="inline-flex items-center gap-3 rounded-full bg-[#E9EDE5] px-5 py-2.5">
                <span className="w-2 h-2 rounded-full bg-[#C66B45]" />
                <p className="text-xs tracking-[3px] uppercase text-[#183F32] font-semibold">
                  Your journey starts here
                </p>
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif leading-[1.12] text-[#183F32]">
                Discover the
                <br />
                world beyond
                <br />
                <span className="italic text-[#C66B45]">
                  ordinary.
                </span>
              </h1>

              <p className="text-lg leading-8 text-[#68776C] max-w-lg">
                Every journey tells a story. Let AI help you
                discover extraordinary destinations and create
                travel experiences that are uniquely yours.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/plan"
                  className="bg-[#183F32] text-white px-8 py-4 rounded-full font-medium shadow-lg shadow-[#183F32]/15 hover:bg-[#C66B45] hover:-translate-y-1 transition-all duration-300"
                >
                  Plan My Journey ↗
                </Link>

                <Link
                  href="/my-trips"
                  className="border border-[#183F32]/30 text-[#183F32] px-8 py-4 rounded-full font-medium hover:bg-[#E9EDE5] hover:border-[#183F32] transition-all duration-300"
                >
                  Explore My Trips
                </Link>
              </div>

              <p className="text-sm text-[#8A9287] pt-2">
                ✦ Smarter planning. More meaningful journeys.
              </p>
            </div>

            {/* HERO IMAGE */}
            <div className="relative group">
              <div
                className="relative h-[440px] lg:h-[560px] rounded-[2rem] overflow-hidden shadow-2xl shadow-[#183F32]/15"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1200')",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-[#183F32]/65 via-transparent to-transparent" />

                <div className="absolute top-6 right-6 bg-[#FFF9F0]/90 backdrop-blur-sm rounded-full px-5 py-3">
                  <span className="text-xs tracking-widest text-[#183F32] font-semibold">
                    TRAVEL INSPIRED ✧
                  </span>
                </div>
              </div>

              <div className="absolute bottom-6 left-5 right-5 md:left-8 md:right-8 bg-[#FFF9F0]/95 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-white/60 group-hover:-translate-y-2 transition-transform duration-300">
                <p className="text-xs tracking-widest text-[#C66B45] uppercase font-semibold">
                  Featured destination
                </p>

                <h3 className="text-2xl font-serif text-[#183F32] mt-2">
                  Santorini, Greece
                </h3>

                <p className="text-sm text-[#68776C] mt-2">
                  ⌖ Aegean Sea · Mediterranean
                </p>
              </div>

              <div className="absolute -bottom-5 -right-3 md:-right-6 bg-[#C66B45] text-white rounded-full w-20 h-20 flex items-center justify-center text-center text-xs font-medium leading-4 shadow-lg rotate-12">
                FIND
                <br />
                YOUR
                <br />
                ESCAPE
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section
        id="destinations"
        className="bg-[#E9EDE5] py-24 border-y border-[#183F32]/5"
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-sm tracking-[4px] uppercase text-[#C66B45] mb-4 font-semibold">
                Curated for curious souls
              </p>

              <h2 className="text-4xl md:text-5xl font-serif text-[#183F32]">
                Discover somewhere
                <span className="italic text-[#C66B45]">
                  {" "}beautiful.
                </span>
              </h2>

              <p className="text-[#68776C] mt-4 max-w-xl leading-7">
                From peaceful escapes to unforgettable adventures,
                find inspiration for your next journey.
              </p>
            </div>

            <Link
              href="/plan"
              className="text-[#183F32] font-semibold border-b-2 border-[#C66B45] pb-2 w-fit hover:text-[#C66B45] transition"
            >
              Discover all destinations ↗
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {destinations.map((destination) => (
              <Link
                href="/plan"
                key={destination.name}
                className="group block"
              >
                <div className="relative h-[370px] rounded-2xl overflow-hidden shadow-lg shadow-[#183F32]/10">
                  <img
                    src={destination.image}
                    alt={`${destination.name}, ${destination.country}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#102C23]/90 via-[#102C23]/5 to-transparent" />

                  <div className="absolute top-5 right-5 bg-[#FFF9F0]/90 text-[#183F32] rounded-full w-10 h-10 flex items-center justify-center group-hover:bg-[#D7B875] transition-colors">
                    ↗
                  </div>

                  <div className="absolute bottom-6 left-5 text-white">
                    <p className="text-xs tracking-widest uppercase text-[#E8C98A] font-semibold">
                      {destination.country}
                    </p>

                    <h3 className="text-2xl font-serif mt-2">
                      {destination.name}
                    </h3>

                    <p className="text-sm text-white/85 mt-2">
                      {destination.description}
                    </p>

                    <span className="inline-block mt-4 text-sm text-[#E8C98A] opacity-0 group-hover:opacity-100 transition-opacity">
                      Explore destination ↗
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WHY TRIPMIND */}
      <section id="why-tripmind" className="bg-[#183F32] py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-sm tracking-[4px] uppercase text-[#E8C98A] mb-5 font-semibold">
              The TripMind experience
            </p>

            <h2 className="text-4xl md:text-5xl font-serif text-[#FFF9F0]">
              Travel planning,
              <span className="italic text-[#E8C98A]">
                {" "}reimagined.
              </span>
            </h2>

            <p className="text-[#D4DFD4] mt-5 leading-7">
              Less time planning. More time experiencing.
              Discover a smarter, more personal way to travel.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group bg-[#FFF9F0] rounded-2xl p-7 hover:-translate-y-2 hover:shadow-2xl hover:shadow-black/20 transition-all duration-300"
              >
                <div
                  className={`w-14 h-14 rounded-xl ${feature.accent} flex items-center justify-center text-[#183F32] text-2xl mb-8 group-hover:rotate-6 transition-transform`}
                >
                  {feature.icon}
                </div>

                <h3 className="text-xl font-serif text-[#183F32]">
                  {feature.title}
                </h3>

                <p className="text-sm text-[#68776C] mt-4 leading-7">
                  {feature.description}
                </p>

                <Link
                  href="/plan"
                  className="block text-[#C66B45] font-semibold mt-6 text-sm hover:text-[#183F32] transition-colors"
                >
                  {feature.title === "AI-powered itineraries"
                    ? "Travel your way ↗"
                    : feature.title === "Smart budget planning"
                      ? "Spend wisely ↗"
                      : feature.title === "Personalised discovery"
                        ? "Find inspiration ↗"
                        : "Plan with ease ↗"}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden py-28 px-6">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=2000&q=85')",
          }}
        />

        <div className="absolute inset-0 bg-[#102C23]/70" />

        <div className="absolute top-10 right-10 w-44 h-44 rounded-full border border-[#E8C98A]/40 pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <p className="text-sm tracking-[5px] uppercase text-[#E8C98A] mb-6 font-semibold">
            Your adventure begins here
          </p>

          <h2 className="text-4xl md:text-6xl lg:text-7xl font-serif leading-tight text-white">
            Your next story
            <br />
            starts <span className="italic text-[#E8C98A]">here.</span>
          </h2>

          <p className="max-w-xl mx-auto mt-7 text-lg leading-8 text-white/85">
            Dream about somewhere beautiful.
            We'll help you turn that dream into a journey
            worth remembering.
          </p>

          <Link
            href="/plan"
            className="inline-flex items-center gap-3 mt-10 px-9 py-4 rounded-full bg-[#E8C98A] text-[#183F32] font-semibold hover:bg-[#FFF9F0] hover:scale-105 transition-all duration-300 shadow-xl"
          >
            Start Planning Your Journey ↗
          </Link>

          <p className="mt-7 text-sm text-white/75 tracking-wide">
            Thoughtful journeys. Extraordinary memories.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#102C23] text-[#FFF9F0]">
        <div className="max-w-7xl mx-auto px-6 md:px-10 pt-20 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-16">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-[#E8C98A] flex items-center justify-center text-[#183F32] text-2xl">
                  ✧
                </div>

                <div>
                  <h2 className="text-2xl font-serif tracking-wide">
                    TRIPMIND
                  </h2>
                  <p className="text-[9px] tracking-[4px] text-[#E8C98A]">
                    AI TRAVEL STUDIO
                  </p>
                </div>
              </div>

              <p className="max-w-sm text-sm leading-7 text-white/65">
                Thoughtfully designed journeys, powered by AI.
                Discover extraordinary destinations and create
                memories that last a lifetime.
              </p>

              <p className="mt-7 text-sm italic font-serif text-[#E8C98A]">
                Travel beyond the ordinary.
              </p>
            </div>

            <div>
              <h3 className="text-sm tracking-[2px] uppercase text-[#E8C98A] mb-7">
                Explore
              </h3>

              <ul className="space-y-4 text-sm text-white/70">
                <li>
                  <Link href="/" className="hover:text-[#E8C98A] transition">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/plan" className="hover:text-[#E8C98A] transition">
                    Plan Your Journey
                  </Link>
                </li>
                <li>
                  <Link href="/my-trips" className="hover:text-[#E8C98A] transition">
                    My Trips
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm tracking-[2px] uppercase text-[#E8C98A] mb-7">
                Discover
              </h3>

              <ul className="space-y-4 text-sm text-white/70">
                <li>Amalfi Coast, Italy</li>
                <li>Kyoto, Japan</li>
                <li>Swiss Alps, Switzerland</li>
                <li>Bali, Indonesia</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-5">
              <p className="text-xs text-white/50">
                © 2027 TripMind AI. All rights reserved.
              </p>

              <p className="text-sm font-serif italic text-[#E8C98A]">
                Every journey begins with a dream. ✧
              </p>

              <a
                href="#top"
                className="text-xs text-white/70 hover:text-[#E8C98A] transition"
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
