// The Course Researcher's data: every Level 6 and 7 apprenticeship standard (the official
// definition of a course), from content/standards (see scripts/import-standards.ts), linked to the
// roles that train towards it. Server-only: read from disk at build time.
import "server-only";

import fs from "node:fs";
import path from "node:path";

import { getRoles } from "@/lib/roles";
import type { Role } from "@/lib/types";

export type Ksb = { id: string; text: string; /** Specialisms (1-based) it belongs to; empty means core. */ options: number[] };

export type Standard = {
  reference: string;
  slug: string;
  title: string;
  level: number;
  version: string;
  degree: "integrated" | "non-integrated" | null;
  route: string;
  overview: string;
  summary: string;
  durationMonths: number | null;
  maxFunding: number | null;
  assessmentMonths: number | null;
  jobTitles: string[];
  keywords: string[];
  professionalRecognition: { body: string; level: string }[];
  regulatedBody: string | null;
  options: string[];
  duties: { text: string; options: number[] }[];
  knowledge: Ksb[];
  skills: Ksb[];
  behaviours: Ksb[];
  standardUrl: string | null;
  assessmentPlanUrl: string | null;
  updated: string | null;
};

/** What the course list needs, without the long text, so the researcher page stays light. */
export type StandardSummary = Pick<
  Standard,
  "reference" | "slug" | "title" | "level" | "degree" | "route" | "overview" | "durationMonths" | "jobTitles" | "keywords" | "options"
> & { roles: number; openRoles: number; providers: string[] };

const DIR = path.join(process.cwd(), "content", "standards");

let cache: Standard[] | undefined;

export function getStandards(): Standard[] {
  cache ??= fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Standard)
    .sort((a, b) => a.title.localeCompare(b.title));
  return cache;
}

export const getStandard = (slug: string) => getStandards().find((s) => s.slug === slug) ?? null;

// ---------------------------------------------------------------------------------------------
// Linking roles to standards. Listings name the course in `qualification`, written many ways:
// "Civil engineer (Level 6)", "BSc (Hons) Digital and Technology Solutions degree",
// "Chartered Surveyor Degree Apprenticeship". Normalise both sides and compare.

const NOISE =
  /\b(bsc|beng|meng|msc|ba|ma|llb|hons|degree|degrees|apprenticeship|apprentice|integrated|level \d|in|the|a|an|of|with)\b/g;
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/&/g, " and ")
    .replace(/[^a-z ]+/g, " ")
    .replace(NOISE, " ")
    .replace(/\s+/g, " ")
    .trim();

// Common ways listings name a course that don't contain the standard's title.
const ALIASES: [RegExp, string][] = [
  [/digital (and|&) technology solutions|\bdts\b/i, "ST0119"],
  [/solicitor/i, "ST0246"],
  [/chartered manager|chartered management/i, "ST0272"],
  [/quantity survey|building survey|chartered survey|rural practice/i, "ST0331"],
  [/accountan|\baca\b|\bacca\b|taxation professional/i, "ST0002"],
  [/data scien/i, "ST0585"],
  [/cyber security/i, "ST0409"],
];

let index: Map<string, Standard> | undefined;
let byReference: Map<string, Standard> | undefined;

function lookup(qualification: string | null): Standard | null {
  if (!qualification) return null;
  if (!index) {
    index = new Map(getStandards().map((s) => [norm(s.title), s]));
    byReference = new Map(getStandards().map((s) => [s.reference, s]));
  }
  const q = norm(qualification);
  if (!q) return null;
  const exact = index.get(q);
  if (exact) return exact;
  // The listing's text contains a standard's full title, or the other way round. Prefer the longest
  // title, so "electrical and electronic engineer" beats "engineer".
  let best: Standard | null = null;
  for (const [title, s] of index) {
    if (title.length < 6) continue;
    if ((q.includes(title) || (q.length >= 12 && title.includes(q))) && (!best || title.length > norm(best.title).length)) best = s;
  }
  if (best) return best;
  for (const [re, ref] of ALIASES) if (re.test(qualification)) return byReference!.get(ref) ?? null;
  return null;
}

let roleLinks: Map<string, Standard | null> | undefined;

/** The standard a role trains towards, when its listing names one we can recognise. */
export function standardForRole(role: Pick<Role, "id" | "qualification" | "title">): Standard | null {
  roleLinks ??= new Map(getRoles().map((o) => [o.id, lookup(o.qualification) ?? lookup(o.title)]));
  return roleLinks.get(role.id) ?? null;
}

export function rolesForStandard(s: Standard): Role[] {
  return getRoles().filter((o) => standardForRole(o)?.reference === s.reference);
}

/** Universities and colleges that deliver this course, from the listings, most common first. */
export function providersForStandard(s: Standard): { name: string; roles: number }[] {
  const counts = new Map<string, number>();
  for (const o of rolesForStandard(s)) if (o.trainingProvider) counts.set(o.trainingProvider, (counts.get(o.trainingProvider) ?? 0) + 1);
  return [...counts].map(([name, roles]) => ({ name, roles })).sort((a, b) => b.roles - a.roles || a.name.localeCompare(b.name));
}

export const isOpen = (o: Pick<Role, "closes">, today: string) => !o.closes || o.closes >= today;

export function getStandardSummaries(): StandardSummary[] {
  const today = new Date().toISOString().slice(0, 10);
  return getStandards().map((s) => {
    const roles = rolesForStandard(s);
    return {
      reference: s.reference,
      slug: s.slug,
      title: s.title,
      level: s.level,
      degree: s.degree,
      route: s.route,
      overview: s.overview,
      durationMonths: s.durationMonths,
      jobTitles: s.jobTitles,
      keywords: s.keywords,
      options: s.options,
      roles: roles.length,
      openRoles: roles.filter((o) => isOpen(o, today)).length,
      providers: providersForStandard(s).map((p) => p.name),
    };
  });
}

/** "48 months" → "4 years"; "30 months" → "2.5 years". */
export function formatMonths(months: number | null) {
  if (!months) return "Not published";
  if (months < 12) return `${months} months`;
  const years = Math.round((months / 12) * 2) / 2;
  return `${years} ${years === 1 ? "year" : "years"}`;
}
