// Distances between towns, for the "within N miles" filter. Safe in client components.
import data from "../../content/places.json";

const PLACES = data as unknown as Record<string, [lat: number, lng: number]>;

export const DISTANCES = [10, 20, 30, 50] as const;

export const hasCoordinates = (place: string) => Object.hasOwn(PLACES, place);

/** Every town with known coordinates, A to Z. */
export const placeNames = Object.keys(PLACES);

/** Straight-line miles between two towns, or null if either isn't in content/places.json. */
export function milesBetween(a: string, b: string): number | null {
  if (a === b) return 0;
  if (!hasCoordinates(a) || !hasCoordinates(b)) return null;
  const rad = (d: number) => (d * Math.PI) / 180;
  const [lat1, lng1] = PLACES[a].map(rad);
  const [lat2, lng2] = PLACES[b].map(rad);
  const h = Math.sin((lat2 - lat1) / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin((lng2 - lng1) / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
}

export function isWithin(from: string, to: string, miles: number) {
  const d = milesBetween(from, to);
  return d !== null && d <= miles;
}
