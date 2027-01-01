// Looks up coordinates for every town in the listings, for the "within N miles" filter.
//
//   bun run places     add any town missing from content/places.json
//
// Uses postcodes.io (Ordnance Survey Open Names, Open Government Licence). Only town names are sent.
// Places it can't find, or that share a name with somewhere bigger, go in MANUAL below.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const ROLES = path.join(ROOT, "content", "roles");
const OUT = path.join(ROOT, "content", "places.json");

type Point = [lat: number, lng: number];

const MANUAL: Record<string, Point> = {
  // Northern Ireland isn't in Ordnance Survey data.
  Belfast: [54.597, -5.93],
  Dunmurry: [54.549, -6.005],
  Hillsborough: [54.463, -6.083],
  "Royal Hillsborough": [54.463, -6.083],
  // Shares its name with somewhere else: this is the one the listings mean.
  Ashford: [51.148, 0.871], // Kent
  Blackburn: [53.75, -2.482], // Lancashire
  Bromley: [51.406, 0.015], // south-east London
  Broughton: [53.164, -2.99], // Flintshire (Airbus)
  Croydon: [51.376, -0.098],
  Edmonton: [51.625, -0.06], // north London
  Gatwick: [51.156, -0.161],
  Greenside: [54.95, -1.745], // Tyne and Wear
  Hockley: [51.604, 0.655], // Essex
  "St Ives": [52.324, -0.074], // Cambridgeshire
  // Listed under a fuller name in the data.
  Hull: [53.744, -0.336],
  Malvern: [52.112, -2.325],
  Medway: [51.39, 0.54],
  "Sutton Coldfield": [52.563, -1.822],
  "Sutton-in-Ashfield": [53.125, -1.262],
  "Tunbridge Wells": [51.132, 0.263],
};

// Left without coordinates, so they only match by name: counties, and a town that could be either of two.
const SKIP = new Set(["Bedfordshire", "Buckinghamshire", "Bute", "Cobham", "Herts", "North Hertfordshire", "West Berkshire", "Yorkshire"]);

// Biggest first: "Ashford" should be the town in Kent, not a hamlet in Devon.
const TYPES = ["City", "Town", "Suburban Area", "Village", "Other Settlement", "Hamlet"];

type Place = { name_1: string; name_2: string | null; local_type: string; county_unitary: string | null; latitude: number; longitude: number };

async function lookup(name: string): Promise<Point | null> {
  const res = await fetch(`https://api.postcodes.io/places?q=${encodeURIComponent(name)}&limit=100`);
  if (!res.ok) throw new Error(`${res.status} looking up ${name}`);
  const { result } = (await res.json()) as { result: Place[] | null };
  const same = (s: string | null) => s?.toLowerCase() === name.toLowerCase();
  const rank = (p: Place) => TYPES.indexOf(p.local_type);
  const found = (result ?? []).filter((p) => (same(p.name_1) || same(p.name_2)) && rank(p) >= 0).sort((a, b) => rank(a) - rank(b));
  if (!found.length) return null;
  const tied = found.filter((p) => rank(p) === rank(found[0]));
  if (tied.length > 1) console.log(`? ${name}: ${tied.map((p) => `${p.local_type}, ${p.county_unitary} [${p.latitude.toFixed(3)}, ${p.longitude.toFixed(3)}]`).join(" | ")}`);
  return [Number(found[0].latitude.toFixed(3)), Number(found[0].longitude.toFixed(3))];
}

const places: Record<string, Point> = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
Object.assign(places, MANUAL);

const towns = new Set<string>();
for (const f of fs.readdirSync(ROLES).filter((f) => f.endsWith(".md"))) {
  for (const l of matter(fs.readFileSync(path.join(ROLES, f), "utf8")).data.locations ?? []) towns.add(l);
}

const missing = [...towns].filter((t) => !places[t] && !SKIP.has(t)).sort();
for (let i = 0; i < missing.length; i += 5) {
  await Promise.all(
    missing.slice(i, i + 5).map(async (t) => {
      const point = await lookup(t);
      if (point) places[t] = point;
      else console.log(`✗ ${t}: not found (add to MANUAL if it's a real town)`);
    }),
  );
}

const lines = Object.keys(places).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(places[k])}`);
fs.writeFileSync(OUT, `{\n${lines.join(",\n")}\n}\n`);
console.log(`✓ ${lines.length} places, ${missing.filter((t) => places[t]).length} added`);
