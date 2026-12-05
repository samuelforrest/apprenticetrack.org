// Loads content/roles/*.md at build time. Server-only: every listing
// page is pre-rendered, so there is no database behind the directory.
import "server-only";

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import type { Level, Sector } from "@/lib/taxonomy";
import { slugify } from "@/lib/slug";
import type { Role, RoleSummary } from "@/lib/types";

const DIR = path.join(process.cwd(), "content", "roles");

// YAML turns unquoted 2027-01-31 into a Date; keep dates as YYYY-MM-DD strings.
const toDate = (v: unknown) =>
  v instanceof Date ? v.toISOString().slice(0, 10) : typeof v === "string" && v ? v : null;

function logoFor(website: string | null) {
  if (!website) return null;
  try {
    // careers.example.co.uk → example.co.uk
    const labels = new URL(website).hostname.toLowerCase().replace(/^www\./, "").split(".");
    const secondLevel = /^(co|org|ac|gov|nhs|ltd|plc|me|net|sch)$/.test(labels.at(-2) ?? "");
    const domain = labels.slice(secondLevel ? -3 : -2).join(".");
    const token = process.env.NEXT_PUBLIC_LOGO_DEV_TOKEN;
    return token
      ? `https://img.logo.dev/${domain}?token=${token}&size=128&format=png&retina=true`
      : `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
  } catch {
    return null;
  }
}

let cache: Role[] | undefined;

export function getRoles(): Role[] {
  if (cache) return cache;
  cache = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
      return {
        id: file.replace(/\.md$/, ""),
        file: `content/roles/${file}`,
        title: String(data.title),
        company: String(data.company),
        companyWebsite: data.company_website ?? null,
        logoUrl: logoFor(data.company_website ?? null),
        level: data.level as Level,
        sectors: (data.sectors ?? []) as Sector[],
        locations: data.locations ?? [],
        workPattern: data.work_pattern ?? null,
        salary: data.salary ?? null,
        salaryMax: data.salary_max ?? null,
        salaryNote: data.salary_note ?? null,
        duration: data.duration ?? null,
        eligibility: data.eligibility ?? null,
        qualification: data.qualification ?? null,
        trainingProvider: data.training_provider ?? null,
        visaSponsorship: data.visa_sponsorship ?? null,
        opens: toDate(data.opens),
        closes: toDate(data.closes),
        rolling: Boolean(data.rolling),
        starts: toDate(data.starts),
        applyUrl: String(data.apply_url),
        sourceUrl: String(data.source_url),
        added: toDate(data.added),
        lastVerified: toDate(data.last_verified),
        description: content.trim() || null,
      } satisfies Role;
    })
    .sort((a, b) => a.company.localeCompare(b.company) || a.title.localeCompare(b.title));
  return cache;
}

export const getRole = (id: string) => getRoles().find((o) => o.id === id) ?? null;

export function toSummary(o: Role): RoleSummary {
  const summary: Partial<Role> = { ...o };
  delete summary.description;
  delete summary.file;
  return summary as RoleSummary;
}

/** Newest first, by when each listing was added (ties broken by opening date). */
export function getRecentRoles(): Role[] {
  return [...getRoles()].sort(
    (a, b) =>
      (b.added ?? "").localeCompare(a.added ?? "") ||
      (b.opens ?? "").localeCompare(a.opens ?? "") ||
      a.company.localeCompare(b.company),
  );
}

/** A group of listings sharing an employer or a training provider, for /employers and /universities. */
export type RoleGroup = {
  slug: string;
  name: string;
  roles: Role[];
  logoUrl: string | null;
  website: string | null;
  sectors: string[];
  locations: string[];
};

function groupBy(key: (o: Role) => string | null): RoleGroup[] {
  const groups = new Map<string, RoleGroup>();
  for (const o of getRoles()) {
    const name = key(o);
    if (!name) continue;
    const slug = slugify(name);
    if (!slug) continue;
    const g = groups.get(slug) ?? { slug, name, roles: [], logoUrl: null, website: null, sectors: [], locations: [] };
    g.roles.push(o);
    groups.set(slug, g);
  }
  for (const g of groups.values()) {
    const tally = (values: string[]) => {
      const counts = new Map<string, number>();
      for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
      return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v]) => v);
    };
    g.sectors = tally(g.roles.flatMap((o) => o.sectors));
    g.locations = tally(g.roles.flatMap((o) => o.locations));
  }
  return [...groups.values()].sort((a, b) => b.roles.length - a.roles.length || a.name.localeCompare(b.name));
}

let employers: RoleGroup[] | undefined;
let universities: RoleGroup[] | undefined;

export function getEmployers(): RoleGroup[] {
  employers ??= groupBy((o) => o.company).map((g) => {
    const withSite = g.roles.find((o) => o.companyWebsite);
    return { ...g, website: withSite?.companyWebsite ?? null, logoUrl: withSite?.logoUrl ?? null };
  });
  return employers;
}

/** Training providers: mostly universities, plus some colleges and private providers. */
export function getUniversities(): RoleGroup[] {
  universities ??= groupBy((o) => o.trainingProvider);
  return universities;
}

export const getEmployer = (slug: string) => getEmployers().find((g) => g.slug === slug) ?? null;
export const getUniversity = (slug: string) => getUniversities().find((g) => g.slug === slug) ?? null;
