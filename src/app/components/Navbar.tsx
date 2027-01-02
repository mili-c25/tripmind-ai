
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[#183F32]/10 bg-[#F8F5ED]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">

        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 font-serif text-2xl font-bold tracking-wide text-[#183F32]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#183F32] text-xl text-[#D7B875]">
            ✧
          </span>
          TripMind
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center gap-9 md:flex">
          <Link
            href="/plan"
            className="rounded-full bg-[#183F32] px-6 py-3 text-sm font-medium text-[#F8F5ED] transition hover:bg-[#285B47]"
          >
            ✦ Plan Trip
          </Link>

          <Link
            href="/#destinations"
            className="text-sm font-medium text-[#183F32] transition hover:text-[#B68B3C]"
          >
            Explore
          </Link>

          <Link
            href="/#why-tripmind"
            className="text-sm font-medium text-[#183F32] transition hover:text-[#B68B3C]"
          >
            About
          </Link>

          <Link
            href="/my-trips"
            className="text-sm font-medium text-[#183F32] transition hover:text-[#B68B3C]"
          >
            My Trips
          </Link>
        </div>

        {/* Mobile Plan Button */}
        <Link
          href="/plan"
          className="rounded-full bg-[#183F32] px-4 py-2 text-sm text-white md:hidden"
        >
          Plan Trip
        </Link>

      </div>
    </nav>
  );
}
