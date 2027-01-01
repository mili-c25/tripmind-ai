import { geo } from "./places";

export async function findRestaurant(
  lat: number, lon: number, used: Set<string>, categories = "catering.restaurant"
) {
  const list = await geo("/v2/places", {
    categories,
    filter: `circle:${lon},${lat},2000`,
    bias: `proximity:${lon},${lat}`,
    limit: "20",
  });
  const pick = list.find((p: any) => p.name && !used.has(p.name));
  if (!pick) return null;

  used.add(pick.name);
  return { name: pick.name, lat: pick.lat, lon: pick.lon, address: pick.formatted };
}