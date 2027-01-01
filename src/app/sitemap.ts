import type { MetadataRoute } from "next";

import { site } from "@/config/site";
import { getLandingPages } from "@/lib/landing";
import { getRoles } from "@/lib/roles";
import { getStandards } from "@/lib/standards";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`;
  return [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    ...getRoles().map((o) => ({
      url: url(`/roles/${o.id}`),
      ...(o.lastVerified && { lastModified: o.lastVerified }),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...getLandingPages()
      .filter((p) => p.roles.length > 0)
      .map((p) => ({ url: url(`/degree-apprenticeships/${p.slug}`), changeFrequency: "daily" as const, priority: 0.8 })),
    { url: url("/courses"), changeFrequency: "weekly", priority: 0.8 },
    ...getStandards().map((c) => ({
      url: url(`/courses/${c.slug}`),
      ...(c.updated && { lastModified: c.updated }),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    { url: url("/ai"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/privacy"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
