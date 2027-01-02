import DayMap from "./DayMap";

export type RoutineItem = {
  time: string;
  type: string;
  place: { name: string; lat: number; lon: number } | null;
  travel?: { km: number; minutes: number };
};

const ICONS: Record<string, string> = { breakfast: "☕", lunch: "🍛", dinner: "🍽️", visit: "📍" };

export default function DayRoutine({ plan }: { plan: RoutineItem[] }) {
  return (
    <div>
      {plan.some((p) => p.place) && <DayMap plan={plan} />}

      <ol className="ml-4 mt-6 border-l-2 border-[#E8E0D2]">
        {plan.map((item, i) => {
          const previous = plan.slice(0, i).reverse().find((p) => p.place)?.place;
          const origin = previous ? `&origin=${previous.lat},${previous.lon}` : "";
          const isVisit = item.type === "visit";

          return (
            <li key={i} className="relative pb-4 pl-8">
              <span className="absolute -left-[17px] top-2 flex h-8 w-8 items-center justify-center rounded-full border border-[#D7B875] bg-white">
                {ICONS[item.type]}
              </span>
              <div className={`rounded-2xl border p-4 ${isVisit ? "border-[#D7B875] bg-white shadow-sm" : "border-[#F0ECE3] bg-[#FCFBF8]"}`}>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#A18A5A]">
                  {item.time} · {item.type}
                </p>
                <p className="mt-1 break-words text-base font-semibold text-[#183F32] md:text-lg">
                  {item.place?.name ?? "No restaurant found nearby"}
                </p>
                {item.travel && item.travel.km > 0 && (
                  <p className="text-sm text-[#68766B]">
                    About {item.travel.km} km · {item.travel.minutes} min
                  </p>
                )}
                {item.place && (
                  <a target="_blank" rel="noreferrer"
                    href={`https://www.google.com/maps/dir/?api=1${origin}&destination=${item.place.lat},${item.place.lon}`}
                    className="mt-3 inline-block rounded-full bg-[#F1EDE3] px-4 py-2 text-sm text-[#183F32]">
                    Directions ↗
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}