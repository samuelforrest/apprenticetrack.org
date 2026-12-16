import { getRoles } from "@/lib/roles";

// A slim index for the site-wide search (⌘K): just enough to find and label a role.
// Static, and fetched only when the search opens, so it costs nothing on page load.
export const dynamic = "force-static";

export type SearchIndexRole = { id: string; title: string; company: string; level: number; closes: string | null; locations: string[] };

export function GET() {
  const roles: SearchIndexRole[] = getRoles().map((o) => ({
    id: o.id,
    title: o.title,
    company: o.company,
    level: o.level,
    closes: o.closes,
    locations: o.locations.slice(0, 2),
  }));
  return Response.json(roles);
}
