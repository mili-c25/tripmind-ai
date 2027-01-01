import { getPlaces } from "../../lib/places";

export async function GET() {
  const places = await getPlaces("Puri, Odisha", [
    "Jagannath Temple",
    "Puri Beach",
    "Gundicha Temple",
  ]);
  return Response.json(places);
}