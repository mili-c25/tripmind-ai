"use client";

import { useEffect, useState } from "react";

export default function SunsetSky() {
  const [p, setP] = useState(0); // 0 = top of page, 1 = bottom

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#FFF1D6] via-[#FFD9A8] to-[#FFB88A]" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#CDBBF0] via-[#F5B5C8] to-[#FF9E7D]"
        style={{ opacity: p }} />
      <div className="absolute right-[8%] h-28 w-28 rounded-full bg-gradient-to-b from-[#FFD36E] to-[#FF6B4A] shadow-[0_0_80px_30px_rgba(255,150,80,0.45)] md:h-44 md:w-44"
        style={{ top: `${12 + p * 78}%` }} />
    </div>
  );
}