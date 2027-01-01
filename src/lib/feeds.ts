// Feeds for a saved search: an RSS feed of newly added roles and a subscribable calendar of
// deadlines. Both are generated per request from the query string; nothing is stored.
import "server-only";

import { site } from "@/config/site";
import { describeFilters, filtersToQuery, matchesFilters, parseFilters, type RoleFilters } from "@/lib/filter";
import { formatDate, formatLocations, formatSalary } from "@/lib/format";
import { getRecentRoles, toSummary } from "@/lib/roles";
import type { Role } from "@/lib/types";

const londonToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());

/** Roles matching the filters that are still open (or not yet open), newest first. */
export function feedRoles(searchParams: URLSearchParams): { filters: RoleFilters; roles: Role[] } {
  const filters = parseFilters(searchParams);
  const today = londonToday();
  const roles = getRecentRoles().filter(
    (o) => (!o.closes || o.closes >= today) && matchesFilters(toSummary(o), filters),
  );
  return { filters, roles };
}

const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const rfc822 = (d: string) => new Date(`${d}T08:00:00Z`).toUTCString();

export function rssFeed(filters: RoleFilters, roles: Role[]) {
  const query = filtersToQuery(filters);
  const pageUrl = `${site.url}/roles${query ? `?${query}` : ""}`;
  const selfUrl = `${site.url}/feed.xml${query ? `?${query}` : ""}`;
  const title = `${describeFilters(filters)} | ${site.name}`;

  const items = roles.slice(0, 100).map((o) => {
    const url = `${site.url}/roles/${o.id}`;
    const facts = [
      `Level ${o.level}`,
      formatSalary(o.salary, o.salaryMax, "Salary not published"),
      formatLocations(o.locations, 3, "Location not published"),
      o.closes ? `Closes ${formatDate(o.closes)}` : o.rolling ? "Rolling deadline" : "Deadline not published",
    ].join(" · ");
    return [
      "<item>",
      `<title>${xml(`${o.title} at ${o.company}`)}</title>`,
      `<link>${xml(url)}</link>`,
      `<guid isPermaLink="false">${xml(`https://${site.feedId}/roles/${o.id}`)}</guid>`,
      o.added || o.opens ? `<pubDate>${rfc822((o.added ?? o.opens)!)}</pubDate>` : "",
      ...o.sectors.map((s) => `<category>${xml(s)}</category>`),
      `<description>${xml(facts)}</description>`,
      "</item>",
    ].join("");
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${xml(title)}</title>
<link>${xml(pageUrl)}</link>
<atom:link href="${xml(selfUrl)}" rel="self" type="application/rss+xml"/>
<description>${xml(`New degree apprenticeships on ${site.name}. Always confirm details on the employer's official page before applying.`)}</description>
<language>en-gb</language>
<ttl>720</ttl>
${items.join("\n")}
</channel>
</rss>
`;
}

// Feed readers and calendar apps poll; let the CDN answer most of them.
export const FEED_CACHE = "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400";
