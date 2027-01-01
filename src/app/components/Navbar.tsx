
import Link from "next/link";


export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full bg-[#F8F5ED]/95 backdrop-blur-md border-b border-[#E8E0D2]">
      <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between">

        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-xl bg-[#183F32] flex items-center justify-center shadow-sm group-hover:rotate-12 transition-transform duration-300">
            <span className="text-[#D7B875] text-2xl">✧</span>
          </div>

          <div className="flex flex-col">
            <span className="text-xl font-serif font-bold tracking-wide text-[#183F32]">
              TRIPMIND
            </span>
            <span className="text-[9px] tracking-[3px] text-[#A18A5A]">
              AI TRAVEL STUDIO
            </span>
          </div>
        </Link>

        {/* Navigation */}
        <div className="hidden md:flex items-center gap-10">
          <Link
            href="/"
            className="text-sm text-[#46564B] hover:text-[#B18A48] transition-colors"
          >
            Explore
          </Link>

          <Link
            href="/my-trips"
            className="text-sm text-[#46564B] hover:text-[#B18A48] transition-colors"
          >
            My Trips
          </Link>

          <Link
            href="/plan"
            className="group flex items-center gap-3 bg-[#183F32] text-[#F8F5ED] px-6 py-3 rounded-full text-sm hover:bg-[#285743] hover:shadow-lg transition-all duration-300"
          >
            Plan your journey
            <span className="text-[#D7B875] group-hover:translate-x-1 transition-transform">
              ↗
            </span>
          </Link>
        </div>

      </div>
    </nav>
  );
}
