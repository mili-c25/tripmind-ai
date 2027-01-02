import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[#F6D5C3] bg-[#FFF8F1]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6 md:py-4">
        <Link href="/" className="flex items-center gap-2 font-serif text-lg font-bold tracking-wide text-[#3D1F47]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3D1F47] text-[#FFB36B]">✧</span>
          TRIPMIND
        </Link>
        <Link href="/plan" className="rounded-full bg-[#3D1F47] px-4 py-2.5 text-sm text-[#FFF8F1] hover:bg-[#5A2F66]">
          Plan trip ↗
        </Link>
      </div>
    </nav>
  );
}