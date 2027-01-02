import DayMap from "./DayMap";
import Reveal from "./Reveal";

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

      <ol className="ml-4 mt-6 border-l-2 border-[#F6D5C3]">
        {plan.map((item, i) => {
          const previous = plan.slice(0, i).reverse().find((p) => p.place)?.place;
          const origin = previous ? `&origin=${previous.lat},${previous.lon}` : "";
          const isVisit = item.type === "visit";

          return (
            <li key={i} className="relative pb-4 pl-8">
              <span className="absolute -left-[17px] top-2 flex h-8 w-8 items-center justify-center rounded-full border border-[#FFB36B] bg-white">
                {ICONS[item.type]}
              </span>
              <Reveal>
              <div className={`rounded-2xl border p-4 ${isVisit ? "border-[#FFB36B] bg-white shadow-sm" : "border-[#E3EDF5] bg-[#FAFCFE]"}`}>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#C2410C]">
                  {item.time} · {item.type}
                </p>
                <p className="mt-1 break-words text-base font-semibold text-[#3D1F47] md:text-lg">
                  {item.place?.name ?? "No restaurant found nearby"}
                </p>
                {item.travel && item.travel.km > 0 && (
                  <p className="text-sm text-[#556B7D]">
                    About {item.travel.km} km · {item.travel.minutes} min
                  </p>
                )}
                {item.place && (
                  <a target="_blank" rel="noreferrer"
                    href={`https://www.google.com/maps/dir/?api=1${origin}&destination=${item.place.lat},${item.place.lon}`}
                    className="mt-3 inline-block rounded-full bg-[#FFEBDD] px-4 py-2 text-sm text-[#3D1F47]">
                    Directions ↗
                  </a>
                )}
              </div>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}