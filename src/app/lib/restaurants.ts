import { geo } from "./places";

const NOT_A_MEAL_PLACE = /supplier|caterer|sweets?\b|wine|liquor|\bpaan\b/i;
export async function findRestaurant(
  lat: number, lon: number, used: Set<string>, categories = "catering.restaurant"
) {
  let fallback: any;

  // Search wider each time, until there is an unused place
  for (const radius of [2000, 5000, 10000]) {
    const list = await geo("/v2/places", {
      categories: `${categories},catering.fast_food`,
      filter: `circle:${lon},${lat},${radius}`,
      bias: `proximity:${lon},${lat}`,
      limit: "40",
    });
   const named = list.filter((p: any) => p.name && !NOT_A_MEAL_PLACE.test(p.name));
    fallback ??= named[0];
    const pick = named.find((p: any) => !used.has(p.name));

    if (pick) {
      used.add(pick.name);
      return { name: pick.name, lat: pick.lat, lon: pick.lon, address: pick.formatted };
    }
  }

  // Repeating a restaurant is better than showing none
  return fallback
    ? { name: fallback.name, lat: fallback.lat, lon: fallback.lon, address: fallback.formatted }
    : null;
}