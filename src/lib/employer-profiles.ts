// Hiring guides for employers: content/employers/<employer-slug>.md, written from the employer's own
// careers pages and cited in `sources`. Loaded at build time; anything malformed fails the build (and
// CI) with a clear message. Employers without a file still get a detailed page built from listings.
import "server-only";

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import * as z from "zod/v4";

const DIR = path.join(process.cwd(), "content", "employers");

/** Assessment types, each linked to the practice that fits it. */
export const ASSESSMENTS = {
  "online-application": { label: "Online application form", practice: { href: "/course/why-this-apprenticeship", label: "Answering “why this role?”" } },
  cv: { label: "CV", practice: { href: "/cv", label: "CV builder and check" } },
  "cover-letter": { label: "Cover letter", practice: { href: "/cover-letter", label: "Cover letter builder" } },
  "online-test": { label: "Online test", practice: { href: "/situational-judgement", label: "Situational judgement practice" } },
  "situational-judgement": { label: "Situational judgement test", practice: { href: "/situational-judgement", label: "Situational judgement practice" } },
  numerical: { label: "Numerical reasoning test", practice: { href: "/numerical-reasoning", label: "Numerical reasoning practice" } },
  verbal: { label: "Verbal reasoning test", practice: { href: "/verbal-reasoning", label: "Verbal reasoning practice" } },
  logical: { label: "Logical reasoning test", practice: { href: "/logical-reasoning", label: "Logical reasoning practice" } },
  "game-based": { label: "Game-based assessment", practice: { href: "/arctic-shores", label: "Assessment games" } },
  personality: { label: "Personality or work-style questionnaire", practice: { href: "/personality", label: "Personality questionnaire" } },
  "video-interview": { label: "Recorded video interview", practice: { href: "/interview", label: "Video interview practice" } },
  interview: { label: "Interview", practice: { href: "/interview", label: "Interview practice" } },
  "assessment-centre": { label: "Assessment centre", practice: { href: "/course/assessment-centres", label: "Assessment centre guide" } },
  "technical-test": { label: "Technical test", practice: null },
} as const;

export type AssessmentId = keyof typeof ASSESSMENTS;

const date = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "must be a date like 2026-12-05"),
);

const Schema = z
  .object({
    /** Exactly as it appears in listings' `company`. */
    name: z.string().min(1),
    summary: z.string().min(20).max(400),
    careers_url: z.url(),
    headquarters: z.string().optional(),
    employees: z.string().optional(),
    // Fact file: what to know before an interview. Every fact must be supported by `sources`.
    /** A plain-English paragraph on what the company does. */
    what_they_do: z.string().optional(),
    founded: z.string().optional(),
    leadership: z.string().optional(),
    revenue: z.string().optional(),
    ownership: z.string().optional(),
    divisions: z.array(z.object({ name: z.string(), detail: z.string() })).default([]),
    known_for: z.array(z.string()).default([]),
    news: z.array(z.object({ headline: z.string(), date: z.string(), url: z.url() })).default([]),
    competitors: z.array(z.string()).default([]),
    talking_points: z.array(z.string()).default([]),
    /** The application stages in order. Optional: without them the page shows the usual stages. */
    process: z
      .array(z.object({ stage: z.string(), detail: z.string(), type: z.enum(Object.keys(ASSESSMENTS) as [AssessmentId, ...AssessmentId[]]).optional() }))
      .default([]),
    programme: z.array(z.string()).default([]),
    values: z.array(z.string()).default([]),
    tips: z.array(z.string()).default([]),
    sources: z.array(z.object({ title: z.string(), url: z.url() })).min(1, "cite at least one source"),
    last_verified: date,
  })
  .strict();

export type EmployerProfile = {
  slug: string;
  file: string;
  name: string;
  summary: string;
  careersUrl: string;
  headquarters: string | null;
  employees: string | null;
  whatTheyDo: string | null;
  founded: string | null;
  leadership: string | null;
  revenue: string | null;
  ownership: string | null;
  divisions: { name: string; detail: string }[];
  knownFor: string[];
  news: { headline: string; date: string; url: string }[];
  competitors: string[];
  talkingPoints: string[];
  process: { stage: string; detail: string; type: AssessmentId | null }[];
  programme: string[];
  values: string[];
  tips: string[];
  sources: { title: string; url: string }[];
  lastVerified: string;
  /** Optional longer Markdown about the employer. */
  body: string;
};

function parse(file: string): EmployerProfile {
  const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
  const result = Schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `${i.path.join(".") || "(frontmatter)"} ${i.message}`).join("; ");
    throw new Error(`content/employers/${file}: ${issues}`);
  }
  const d = result.data;
  return {
    slug: file.replace(/\.md$/, ""),
    file: `content/employers/${file}`,
    name: d.name,
    summary: d.summary,
    careersUrl: d.careers_url,
    headquarters: d.headquarters ?? null,
    employees: d.employees ?? null,
    whatTheyDo: d.what_they_do ?? null,
    founded: d.founded ?? null,
    leadership: d.leadership ?? null,
    revenue: d.revenue ?? null,
    ownership: d.ownership ?? null,
    divisions: d.divisions,
    knownFor: d.known_for,
    news: d.news,
    competitors: d.competitors,
    talkingPoints: d.talking_points,
    process: d.process.map((p) => ({ ...p, type: p.type ?? null })),
    programme: d.programme,
    values: d.values,
    tips: d.tips,
    sources: d.sources,
    lastVerified: d.last_verified,
    body: content.trim(),
  };
}

let cache: Map<string, EmployerProfile> | undefined;

export function getEmployerProfiles(): Map<string, EmployerProfile> {
  if (!cache) {
    const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".md")) : [];
    cache = new Map(files.map((f) => parse(f)).map((p) => [p.slug, p]));
  }
  return cache;
}

export const getEmployerProfile = (slug: string) => getEmployerProfiles().get(slug) ?? null;
