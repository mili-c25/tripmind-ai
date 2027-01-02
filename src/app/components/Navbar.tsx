import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[#E8E0D2] bg-[#F8F5ED]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6 md:py-4">
        <Link href="/" className="flex items-center gap-2 font-serif text-lg font-bold tracking-wide text-[#183F32]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#183F32] text-[#D7B875]">✧</span>
          TRIPMIND
        </Link>
        <Link href="/plan" className="rounded-full bg-[#183F32] px-4 py-2.5 text-sm text-[#F8F5ED] hover:bg-[#285743]">
          Plan trip ↗
        </Link>
      </div>
    </nav>
  );
}