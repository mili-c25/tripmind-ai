import type { ItinerarySchedule } from "./itinerary-engine";
import { findRestaurant } from "./restaurants";

type Point = { lat: number; lon: number };

// Estimate: straight line + 30% for roads, at 15 km/h
function travel(a: Point, b: Point) {
  const km = Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos((a.lat * Math.PI) / 180)) * 111 * 1.3;
  return { km: Math.round(km * 10) / 10, minutes: Math.ceil((km / 15) * 60) };
}

const clock = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export async function buildRoutine(schedule: ItinerarySchedule) {
  const used = new Set<string>();
  const routine = [];

  for (const day of schedule.days) {
    const stops = day.activities.map((a) => ({
      name: a.place.name,
      lat: a.place.latitude!,
      lon: a.place.longitude!,
      minutes: a.visitDurationMinutes,
    }));
    const plan: any[] = [];

    const meal = async (type: string, time: number, at: Point, categories?: string) =>
      plan.push({ time: clock(time), type, place: await findRestaurant(at.lat, at.lon, used, categories) });

    if (stops.length) {
      await meal("breakfast", 480, stops[0], "catering.cafe,catering.restaurant");
      let now = 540;
      let last = stops[0];
      let hadLunch = false;

      for (const stop of stops) {
        if (!hadLunch && now >= 750) {
          await meal("lunch", now, last);
          now += 60;
          hadLunch = true;
        }
        const trip = travel(last, stop);
        now += trip.minutes;
        plan.push({ time: clock(now), type: "visit", place: stop, travel: trip });
        now += stop.minutes;
        last = stop;
      }

      if (!hadLunch) {
        now = Math.max(now, 780);
        await meal("lunch", now, last);
        now += 60;
      }
      await meal("dinner", Math.max(now, 1200), last);
    }

    routine.push({ dayNumber: day.dayNumber, date: day.date, plan });
  }

  return routine;
}