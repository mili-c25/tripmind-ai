import { findRestaurant } from "../../lib/restaurants";

export async function GET() {
  const used = new Set<string>();
  const [lat, lon] = [19.8047726, 85.8180811]; // Jagannath Temple

  return Response.json({
    breakfast: await findRestaurant(lat, lon, used, "catering.cafe,catering.restaurant"),
    lunch: await findRestaurant(lat, lon, used),
    dinner: await findRestaurant(lat, lon, used),
  });
}