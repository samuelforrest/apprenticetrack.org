import type { MetadataRoute } from "next";

import { site } from "@/config/site";
import { getLandingPages } from "@/lib/landing";
import { getRoles } from "@/lib/roles";
import { getStandards } from "@/lib/standards";
import type { Role } from "@/lib/types";

/** The newest of some YYYY-MM-DD dates, ready to spread into an entry; nothing if there are none. */
function modified(dates: (string | null)[]) {
  const latest = dates.filter((d) => d !== null).sort().at(-1);
  return latest ? { lastModified: latest } : {};
}

/** When a listing last changed: added, or checked against its source. */
const roleDates = (roles: Role[]) => roles.flatMap((o) => [o.added, o.lastVerified]);

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`;
  return [
    { url: url("/"), ...modified(roleDates(getRoles())), changeFrequency: "daily", priority: 1 },
    ...getRoles().map((o) => ({
      url: url(`/roles/${o.id}`),
      ...modified(roleDates([o])),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...getLandingPages()
      .filter((p) => p.roles.length > 0)
      .map((p) => ({
        url: url(`/degree-apprenticeships/${p.slug}`),
        ...modified(roleDates(p.roles)),
        changeFrequency: "daily" as const,
        priority: 0.8,
      })),
    { url: url("/courses"), ...modified(getStandards().map((c) => c.updated)), changeFrequency: "weekly", priority: 0.8 },
    ...getStandards().map((c) => ({
      url: url(`/courses/${c.slug}`),
      ...modified([c.updated]),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    { url: url("/ai"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/privacy"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
