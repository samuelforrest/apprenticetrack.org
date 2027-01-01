// Pages for the searches people make, e.g. "law degree apprenticeships" or "degree
// apprenticeships in Manchester". One per sector, and one per town with enough listings.
import "server-only";

import { getOpenRoles, getRoles } from "@/lib/roles";
import { slugify } from "@/lib/slug";
import { SECTORS } from "@/lib/taxonomy";
import type { Role } from "@/lib/types";

/** Counts closed listings too, so a town's page doesn't vanish when a few roles close. */
const MIN_TOWN_LISTINGS = 8;

export type LandingPage = {
  slug: string;
  kind: "sector" | "town";
  name: string;
  title: string;
  /** The same search in the directory. */
  query: string;
  /** Open roles, as of the build. */
  roles: Role[];
};

let cache: LandingPage[] | undefined;

export function getLandingPages(): LandingPage[] {
  if (cache) return cache;
  const open = getOpenRoles();
  const towns = new Map<string, number>();
  for (const o of getRoles()) for (const l of o.locations) towns.set(l, (towns.get(l) ?? 0) + 1);

  cache = [
    ...SECTORS.map((name): LandingPage => ({
      slug: slugify(name),
      kind: "sector",
      name,
      title: `${name} degree apprenticeships`,
      query: new URLSearchParams({ sector: name }).toString(),
      roles: open.filter((o) => o.sectors.includes(name)),
    })),
    ...[...towns]
      .filter(([, n]) => n >= MIN_TOWN_LISTINGS)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name]): LandingPage => ({
        slug: slugify(name),
        kind: "town",
        name,
        title: `Degree apprenticeships in ${name}`,
        query: new URLSearchParams({ location: name }).toString(),
        roles: open.filter((o) => o.locations.includes(name)),
      })),
  ];
  return cache;
}

export const getLandingPage = (slug: string) => getLandingPages().find((p) => p.slug === slug) ?? null;
