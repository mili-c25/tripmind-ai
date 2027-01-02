"use client";

import { useState } from "react";

// Placeholder rates in ₹. Check them against real prices and adjust.
const RATES = {
  budget: { room: 1200, food: 500, km: 12 },
  standard: { room: 3000, food: 1000, km: 18 },
  premium: { room: 8000, food: 2500, km: 30 },
};

type Props = {
  budget: number;
  level: string;
  travellers: number;
  nights: number;
  km: number;
  tickets: number;
  estimate: number;
};

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export default function BudgetCheck({ budget, level, travellers, nights, km, tickets,estimate }: Props) {
  const [journey, setJourney] = useState(0);
  const rate = RATES[level as keyof typeof RATES] ?? RATES.standard;

  const fare = journey || estimate;
  const rows: [string, number][] = [
    ["Stay (2 people per room)", Math.ceil(travellers / 2) * rate.room * nights],
    ["Food", travellers * rate.food * (nights + 1)],
    ["Local transport", Math.ceil(travellers / 3) * rate.km * km],
    ["Entry tickets", tickets],
    ["Travel to and from", fare],
  ];
  const total = rows.reduce((sum, [, amount]) => sum + amount, 0);
  const left = budget - total;

  return (
    <div className="rounded-3xl bg-[#3D1F47] p-8 text-[#FFF8F1]">
      <h2 className="mb-5 text-3xl font-serif">Budget Check</h2>

      <label className="mb-6 block text-sm">
        Your actual round-trip fare, if you know it (₹)
        <input type="number" min="0" value={journey || ""}
          onChange={(e) => setJourney(Math.max(0, Number(e.target.value)))}
          className="mt-2 block rounded-xl bg-white px-4 py-3 text-[#3D1F47]" />
      </label>

      {rows.map(([name, amount]) => (
        <p key={name} className="flex justify-between py-1">
          <span>{name}</span>
          <span>
            {rupees(amount)}
          </span>
        </p>
      ))}

      <p className="mt-4 flex justify-between border-t border-[#6E4A78] pt-4 text-xl font-semibold">
        <span>Estimated total</span>
        <span>{rupees(total)}</span>
      </p>

      {budget > 0 && (
        <p className="mt-4 text-[#FFB36B]">
          {left >= 0
            ? `Within budget, with about ${rupees(left)} to spare.`
            : `Over budget by about ${rupees(-left)}. Try a lower budget level or fewer nights.`}
        </p>
      )}
    <p className="mt-3 text-sm text-[#D6E4EE]">Fare is a rough distance-based estimate, not a ticket price.</p>
    </div>
  );
}