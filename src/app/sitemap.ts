import type { MetadataRoute } from "next";

import { site } from "@/config/site";
import { getGuides } from "@/lib/guides";
import { getEmployers, getRoles, getUniversities } from "@/lib/roles";
import { PLAYABLE } from "@/lib/games";
import { CATEGORY_PATHS, TESTS, testPath } from "@/lib/tests";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`;
  return [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    { url: url("/roles"), changeFrequency: "daily", priority: 0.9 },
    ...getRoles().map((o) => ({
      url: url(`/roles/${o.id}`),
      ...(o.lastVerified && { lastModified: o.lastVerified }),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    { url: url("/recent"), changeFrequency: "daily", priority: 0.8 },
    { url: url("/employers"), changeFrequency: "weekly", priority: 0.8 },
    ...getEmployers().map((g) => ({ url: url(`/employers/${g.slug}`), changeFrequency: "weekly" as const, priority: 0.6 })),
    { url: url("/universities"), changeFrequency: "weekly", priority: 0.8 },
    ...getUniversities().map((g) => ({ url: url(`/universities/${g.slug}`), changeFrequency: "weekly" as const, priority: 0.6 })),
    { url: url("/course"), changeFrequency: "weekly", priority: 0.8 },
    ...getGuides().map((g) => ({
      url: url(`/course/${g.slug}`),
      lastModified: g.updated ?? g.published,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: url("/insights"), changeFrequency: "weekly", priority: 0.7 },
    { url: url("/ai"), changeFrequency: "monthly", priority: 0.5 },
    { url: url("/cv"), changeFrequency: "monthly", priority: 0.7 },
    ...["/deadline-calendar", "/open-data", "/cover-letter", "/interview", "/coach", "/personality"].map((p) => ({
      url: url(p),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...Object.values(CATEGORY_PATHS).map((p) => ({ url: url(p), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...TESTS.map((t) => ({ url: url(testPath(t)), changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: url("/arctic-shores"), changeFrequency: "monthly", priority: 0.7 },
    { url: url("/arctic-shores/full"), changeFrequency: "monthly", priority: 0.5 },
    ...PLAYABLE.map((g) => ({ url: url(`/arctic-shores/${g.slug}`), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...["/about"].map((p) => ({ url: url(p), changeFrequency: "monthly" as const, priority: 0.3 })),
  ];
}
