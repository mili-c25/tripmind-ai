import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[#D8E5EF] bg-[#F5F9FC]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6 md:py-4">
        <Link href="/" className="flex items-center gap-2 font-serif text-lg font-bold tracking-wide text-[#0B3C5D]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B3C5D] text-[#FF9F7A]">✧</span>
          TRIPMIND
        </Link>
        <Link href="/plan" className="rounded-full bg-[#0B3C5D] px-4 py-2.5 text-sm text-[#F5F9FC] hover:bg-[#14577F]">
          Plan trip ↗
        </Link>
      </div>
    </nav>
  );
}