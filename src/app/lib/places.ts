const KEY = process.env.GEOAPIFY_API_KEY!;

export async function geo(path: string, params: Record<string, string>) {
  const qs = new URLSearchParams({ ...params, apiKey: KEY });
  const start = Date.now();
  const res = await fetch(`https://api.geoapify.com${path}?${qs}`);
  console.log(`${path} ${res.status} ${Date.now() - start}ms`);
  if (!res.ok) throw new Error(`Geoapify error ${res.status}`);
  return (await res.json()).features.map((f: any) => f.properties);
}

const TOO_BROAD = ["country", "state", "county", "district", "city", "postcode"];

// Roughly true if two places are within 200 m of each other
const near = (a: any, b: any) =>
  Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos((a.lat * Math.PI) / 180)) * 111000 < 200;

export async function getPlaces(destination: string, mustSee: string[], radius = 10000) {
  const [city] = await geo("/v1/geocode/search", { text: destination, type: "city", limit: "1" });
  if (!city) throw new Error("City not found");
  const filter = `circle:${city.lon},${city.lat},${radius}`;

  // Keep only AI suggestions that exist inside the circle
  const checked = await Promise.all(mustSee.map(async (name) => {
    const [p] = await geo("/v1/geocode/search", { text: `${name}, ${destination}`, filter, limit: "1" });
    return p && !TOO_BROAD.includes(p.result_type)
      ? { name, lat: p.lat, lon: p.lon, mustSee: true }
      : null;
  }));

  // Add more places from map data
  const nearby = await geo("/v2/places", {
    categories: "tourism.attraction,tourism.sights,religion.place_of_worship,beach,entertainment.museum",
    filter,
    limit: "60",
  });
  const extras = nearby
    .filter((p: any) => p.name)
    .map((p: any) => ({ name: p.name, lat: p.lat, lon: p.lon, mustSee: false }));

  // If the search missed a must-see, look for it in the map data
  const found: any[] = mustSee.map((name, i) => {
    if (checked[i]) return checked[i];
    const words = name.toLowerCase().split(" ");
    const match = extras.find((p: any) =>
      words.every((w) => p.name.toLowerCase().includes(w)));
    return match ? { ...match, name, mustSee: true } : null;
  }).filter(Boolean);

  // Drop places close to a must-see, and repeated names
  const seen = new Set<string>();
  const others = extras.filter((p: any) => {
    const key = p.name.toLowerCase();
    if (seen.has(key) || found.some((f) => near(f, p))) return false;
    seen.add(key);
    return true;
  });

  return [...found, ...others];
}