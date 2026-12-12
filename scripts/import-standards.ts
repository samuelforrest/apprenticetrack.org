// Downloads every Level 6 and 7 apprenticeship standard (the official definition of each course:
// its duties, knowledge, skills and behaviours) from Skills England, and writes one tidy JSON
// file per course to content/standards/, which the Course Researcher (/courses) is built from.
//
//   bun scripts/import-standards.ts            download and write
//   bun scripts/import-standards.ts --cached   reuse .cache/standards/all.json
//
// Contains public sector information licensed under the Open Government Licence v3.0.
// Re-run it every few months: standards are revised, and new ones are approved for delivery.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "content", "standards");
const CACHE = path.join(ROOT, ".cache", "standards", "all.json");
const API = "https://skillsengland.education.gov.uk/api/apprenticeshipstandards";
const UA = "Mozilla/5.0 (compatible; apprenticetrack-import; +https://apprenticetrack.org)";

type Ksb = { id: string; text: string; options: number[] };
type Duty = { text: string; options: number[] };

// The API's text fields are HTML, escaped once more ("&lt;p&gt;").
const decode = (s: string) =>
  s
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
    .replace(/<\/(p|li|h\d)>/g, "\n").replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&rsquo;/g, "’").replace(/&lsquo;/g, "‘").replace(/&ndash;/g, "–").replace(/&mdash;/g, "—").replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n\n").trim();

const clean = (s: unknown) => (typeof s === "string" ? decode(s) : "");
const sentence = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
// Job titles arrive in sentence case, which mangles acronyms: "It consultant", "Ux designer".
const ACRONYMS = /\b(It|Ai|Hr|Bim|Ux|Ui|Cad|Gis|Nhs|Ict|Cnc|Esg|Qa)\b/g;
const label = (s: string) => sentence(s.trim()).replace(ACRONYMS, (w) => w.toUpperCase());

/** "Digital and technology solutions professional (integrated degree)" → "digital-and-technology-solutions-professional" */
const slugFor = (title: string) =>
  title
    .replace(/\((integrated )?degree\)/i, "")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function download(): Promise<unknown[]> {
  if (process.argv.includes("--cached") && fs.existsSync(CACHE)) return JSON.parse(fs.readFileSync(CACHE, "utf8"));
  const res = await fetch(API, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} from ${API}`);
  const text = await res.text();
  fs.mkdirSync(path.dirname(CACHE), { recursive: true });
  fs.writeFileSync(CACHE, text);
  return JSON.parse(text);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function convert(s: any) {
  // Specialisms ("options"), numbered from 1 in the order the standard lists them. 0 means core.
  const optionIds: string[] = (s.options ?? []).map((o: { optionId: string }) => o.optionId);
  const optionIndex = (id: string) => optionIds.indexOf(id) + 1;

  // A KSB belongs to the specialisms whose duties use it. KSBs used by a core duty, or by no duty
  // at all, are core: everyone on the course covers them.
  const usedBy = new Map<string, Set<number>>();
  const duties: Duty[] = [];
  for (const d of s.duties ?? []) {
    const opts: number[] = d.isThisACoreDuty ? [] : (d.mappedOptions ?? []).map(optionIndex).filter((n: number) => n > 0);
    duties.push({ text: sentence(clean(d.dutyDetail)), options: opts });
    for (const id of [...(d.mappedKnowledge ?? []), ...(d.mappedSkills ?? []), ...(d.mappedBehaviour ?? [])]) {
      const set = usedBy.get(id) ?? new Set<number>();
      if (opts.length === 0) set.add(0);
      else for (const o of opts) set.add(o);
      usedBy.set(id, set);
    }
  }
  const ksbs = (list: { detail: string }[] | undefined, key: string, prefix: string): Ksb[] =>
    (list ?? []).map((k, i) => {
      const set = usedBy.get((k as unknown as Record<string, string>)[key]);
      const options = !set || set.has(0) ? [] : [...set].sort((a, b) => a - b);
      return { id: `${prefix}${i + 1}`, text: sentence(clean(k.detail)), options };
    });

  const summary = clean(s.occupationalSummary);
  return {
    reference: String(s.referenceNumber),
    slug: slugFor(String(s.title)),
    title: String(s.title).replace(/\s*\((integrated )?degree\)\s*$/i, ""),
    level: Number(s.level),
    version: String(s.version ?? s.versionNumber ?? ""),
    degree: s.integratedDegree === "integrated degree" ? "integrated" : s.integratedDegree ? "non-integrated" : null,
    route: String(s.route ?? ""),
    overview: sentence(clean(s.overviewOfRole)),
    summary,
    durationMonths: Number(s.typicalDuration) || null,
    maxFunding: Number(s.maxFunding) || null,
    assessmentMonths: Number(s.ePALength) || null,
    jobTitles: [...new Set<string>((s.typicalJobTitles ?? s.jobRoles ?? []).map(label).filter(Boolean))],
    keywords: (s.keywords ?? []).map((k: string) => k.trim()).filter(Boolean),
    professionalRecognition: (s.professionalRecognition ?? [])
      .map((p: { bodyName?: string; level?: string }) => ({ body: (p.bodyName ?? "").trim(), level: (p.level ?? "").trim() }))
      .filter((p: { body: string }) => p.body),
    regulatedBody: s.regulated ? (s.regulatedBody ?? "").trim() || null : null,
    options: (s.options ?? []).map((o: { title: string }) => label(o.title)),
    duties,
    knowledge: ksbs(s.knowledges, "knowledgeId", "K"),
    skills: ksbs(s.skills, "skillId", "S"),
    behaviours: ksbs(s.behaviours, "behaviourId", "B"),
    standardUrl: s.standardPageUrl ?? null,
    assessmentPlanUrl: s.assessmentPlanUrl ?? null,
    updated: typeof s.lastUpdated === "string" ? s.lastUpdated.slice(0, 10) : null,
  };
}

const all = await download();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const wanted = (all as any[]).filter((s) => s.status === "Approved for delivery" && (s.level === 6 || s.level === 7));
const courses = wanted.map(convert).sort((a, b) => a.title.localeCompare(b.title));

// Slugs must be unique: add the level if two courses share a name.
const seen = new Map<string, number>();
for (const c of courses) seen.set(c.slug, (seen.get(c.slug) ?? 0) + 1);
for (const c of courses) if (seen.get(c.slug)! > 1) c.slug = `${c.slug}-level-${c.level}`;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const c of courses) fs.writeFileSync(path.join(OUT, `${c.slug}.json`), `${JSON.stringify(c, null, 2)}\n`);

const kb = courses.reduce((n, c) => n + JSON.stringify(c).length, 0) / 1024;
console.log(`Wrote ${courses.length} Level 6 and 7 standards to content/standards (${Math.round(kb)} KB).`);
