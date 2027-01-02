import { geo } from "./places";

export type MealRequest = {
  item: { place: any };
  at: { lat: number; lon: number };
  categories?: string;
};

const NOT_A_MEAL_PLACE = /supplier|caterer|sweets?\b|wine|liquor|\bpaan\b/i;

const search = ({ at, categories = "catering.restaurant" }: MealRequest) =>
  geo("/v2/places", {
    categories: `${categories},catering.fast_food`,
    filter: `circle:${at.lon},${at.lat},10000`,
    bias: `proximity:${at.lon},${at.lat}`,
    limit: "40",
  });

export async function fillMeals(requests: MealRequest[]) {
  const used = new Set<string>();

  for (let i = 0; i < requests.length; i += 4) {
    const batch = requests.slice(i, i + 4);
    const lists = await Promise.all(batch.map(search));

    batch.forEach(({ item }, j) => {
      const named = lists[j].filter((p: any) => p.name && !NOT_A_MEAL_PLACE.test(p.name));
      const pick = named.find((p: any) => !used.has(p.name)) ?? named[0];
      if (!pick) return;
      used.add(pick.name);
      item.place = { name: pick.name, lat: pick.lat, lon: pick.lon, address: pick.formatted };
    });
  }
}