import DayMap from "./DayMap";

export type RoutineItem = {
  time: string;
  type: string;
  place: { name: string; lat: number; lon: number } | null;
  travel?: { km: number; minutes: number };
};

export default function DayRoutine({ plan }: { plan: RoutineItem[] }) {
  return (
    <div className="mb-8 space-y-3">
      {plan.some((p) => p.place) && <DayMap plan={plan} />}
      {plan.map((item, i) => {
        const previous = plan.slice(0, i).reverse().find((p) => p.place)?.place;
        const origin = previous ? `&origin=${previous.lat},${previous.lon}` : "";

        return (
          <div key={i} className="flex gap-4 rounded-2xl border border-[#F0ECE3] bg-[#FCFBF8] p-4">
            <span className="font-semibold text-[#A18A5A]">{item.time}</span>
            <div>
              <p className="font-semibold capitalize text-[#183F32]">
                {item.type}: {item.place?.name ?? "No restaurant found nearby"}
              </p>
              {item.travel && item.travel.km > 0 && (
                <p className="text-sm text-[#68766B]">
                  About {item.travel.km} km, {item.travel.minutes} min (estimate)
                </p>
              )}
              {item.place && (
                <a
                  className="text-sm underline text-[#183F32]"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/maps/dir/?api=1${origin}&destination=${item.place.lat},${item.place.lon}`}
                >
                  Get directions
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}