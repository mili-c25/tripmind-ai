import type { ItinerarySchedule } from "./itinerary-engine";
import { fillMeals, type MealRequest } from "./restaurants";
import { geo } from "./places";

type Point = { lat: number; lon: number };

export async function findHotel(hotel: string | undefined, location: string) {
  if (!hotel?.trim()) return undefined;
  const [p] = await geo("/v1/geocode/search", { text: `${hotel}, ${location}`, limit: "1" });
  const broad = ["country", "state", "county", "district", "city", "postcode"];
  return p && !broad.includes(p.result_type) ? { lat: p.lat, lon: p.lon } : undefined;
}

export function toMinutes(time: string | undefined, fallback: number) {
  const m = /^(\d{2}):(\d{2})$/.exec(time ?? "");
  return m ? Number(m[1]) * 60 + Number(m[2]) : fallback;
}

function travel(a: Point, b: Point) {
  const km = Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos((a.lat * Math.PI) / 180)) * 111 * 1.3;
  return { km: Math.round(km * 10) / 10, minutes: Math.ceil((km / 15) * 60) };
}

const clock = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export async function buildRoutine(
  schedule: ItinerarySchedule, arrive: number, depart: number, hotel?: Point
) {
  const meals: MealRequest[] = [];
  const routine = [];
  let lastPoint: Point | undefined;

  for (const [index, day] of schedule.days.entries()) {
    const isFirst = index === 0;
    const isLast = index === schedule.days.length - 1;
    const start = isFirst ? Math.max(540, arrive + 60) : 540;
    const end = isLast ? depart - 120 : 1200;
    const stops = day.activities.map((a) => ({
      name: a.place.name,
      lat: a.place.latitude!,
      lon: a.place.longitude!,
      minutes: a.visitDurationMinutes,
    }));
    const plan: any[] = [];

    // Note each meal now; restaurants are searched together at the end
    const meal = (type: string, time: number, at: Point, categories?: string) => {
      const item = { time: clock(time), type, place: null };
      plan.push(item);
      meals.push({ item, at, categories });
    };

    if (stops.length) {
      if (start === 540 && end >= 540) {
        meal("breakfast", 480, hotel ?? stops[0], "catering.cafe,catering.restaurant");
      }
      let now = start;
      let last: Point = hotel ?? stops[0];
      let hadLunch = start >= 900;

      for (const stop of stops) {
        if (!hadLunch && now >= 750) {
          meal("lunch", now, last);
          now += 60;
          hadLunch = true;
        }
        const trip = travel(last, stop);
        if (now + trip.minutes + stop.minutes > end) continue;
        now += trip.minutes;
        plan.push({ time: clock(now), type: "visit", place: stop, travel: trip });
        now += stop.minutes;
        last = stop;
      }

      if (!hadLunch && end >= 780) {
        now = Math.max(now, 780);
        meal("lunch", now, last);
        now += 60;
      }
      if (!isLast || end >= 1200) meal("dinner", Math.max(now, 1200), hotel ?? last);
      lastPoint = last;
    } else if (isLast && depart > 540 && (hotel ?? lastPoint)) {
      meal("breakfast", 480, (hotel ?? lastPoint)!, "catering.cafe,catering.restaurant");
    }

    routine.push({ dayNumber: day.dayNumber, date: day.date, plan });
  }

  await fillMeals(meals);
  return routine;
}