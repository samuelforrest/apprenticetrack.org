import type { MetadataRoute } from "next";

import { site } from "@/config/site";
import { getRoles } from "@/lib/roles";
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
    { url: url("/ai"), changeFrequency: "monthly", priority: 0.5 },
  ];
}
