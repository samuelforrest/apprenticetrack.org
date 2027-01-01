// The directory's filters, shared by the /roles page (in the browser) and the RSS and
// calendar feeds (on the server), so a subscribed feed always matches the search it came from.
import { formatLocations } from "@/lib/format";
import { DISTANCES, isWithin } from "@/lib/places";
import { LEVELS, SECTORS } from "@/lib/taxonomy";
import type { RoleSummary } from "@/lib/types";

export type RoleFilters = {
  q: string;
  level: string;
  sector: string;
  location: string;
  /** Miles around `location` to include; 0 means that place only. */
  within: number;
};

export const NO_FILTERS: RoleFilters = { q: "", level: "all", sector: "all", location: "all", within: 0 };

/** Reads filters from a query string, ignoring anything that isn't a known value. */
export function parseFilters(params: { get(key: string): string | null }): RoleFilters {
  const level = params.get("level") ?? "all";
  const sector = params.get("sector") ?? "all";
  const location = (params.get("location") ?? "all").slice(0, 80) || "all";
  const within = Number(params.get("within"));
  return {
    q: (params.get("q") ?? "").trim().slice(0, 100),
    level: LEVELS.some((l) => String(l.id) === level) ? level : "all",
    sector: (SECTORS as readonly string[]).includes(sector) ? sector : "all",
    location,
    within: location !== "all" && (DISTANCES as readonly number[]).includes(within) ? within : 0,
  };
}

export function matchesFilters(o: RoleSummary, f: RoleFilters): boolean {
  if (f.level !== "all" && String(o.level) !== f.level) return false;
  if (f.sector !== "all" && !o.sectors.includes(f.sector as never)) return false;
  if (f.location !== "all" && !o.locations.some((l) => l === f.location || (f.within > 0 && isWithin(f.location, l, f.within)))) {
    return false;
  }
  const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = [o.title, o.company, o.qualification ?? "", o.trainingProvider ?? "", ...o.sectors, ...o.locations]
    .join(" ")
    .toLowerCase();
  return terms.every((t) => haystack.includes(t));
}

/** The filters as a query string (without "?"), leaving out defaults. */
export function filtersToQuery(f: RoleFilters): string {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.level !== "all") params.set("level", f.level);
  if (f.sector !== "all") params.set("sector", f.sector);
  if (f.location !== "all") params.set("location", f.location);
  if (f.location !== "all" && f.within) params.set("within", String(f.within));
  return params.toString();
}

/** A human name for a filtered search, e.g. "Level 6 Technology roles in London matching “data”". */
export function describeFilters(f: RoleFilters): string {
  const parts = [
    f.level !== "all" ? `Level ${f.level}` : null,
    f.sector !== "all" ? f.sector : null,
    "degree apprenticeships",
    f.location !== "all" ? `${f.within ? `within ${f.within} miles of` : "in"} ${formatLocations([f.location])}` : null,
    f.q ? `matching “${f.q}”` : null,
  ].filter(Boolean);
  const text = parts.join(" ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
