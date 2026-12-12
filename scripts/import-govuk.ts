// Finds Level 6 and 7 apprenticeships on GOV.UK Find an apprenticeship that aren't listed yet,
// and drafts a content/roles/*.md file for each one.
//
//   bun scripts/import-govuk.ts           report only: new, re-posted and closed-early vacancies
//   bun scripts/import-govuk.ts --write   write files for new vacancies, point re-posts at their new
//                                         advert, and set the real closing date on ones closed early
//   bun scripts/import-govuk.ts --cached  reuse pages already downloaded to .cache/govuk
//
// GOV.UK content is Crown copyright, published under the Open Government Licence. Requests are
// spaced a second apart. Always review the drafted files (names, sectors, locations) before merging:
// unknown employers and providers are flagged, and get an entry in EMPLOYERS/PROVIDERS below.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const ROLES = path.join(ROOT, "content", "roles");
const CACHE = path.join(ROOT, ".cache", "govuk");
const BASE = "https://www.findapprenticeship.service.gov.uk";
const SEARCH = `${BASE}/apprenticeships?sort=AgeAsc&levelIds=6&levelIds=7`;
const UA = "Mozilla/5.0 (compatible; apprenticetrack-import; +https://apprenticetrack.org)";

const args = new Set(process.argv.slice(2));
const WRITE = args.has("--write");
const CACHED = args.has("--cached");
const TODAY = new Date().toISOString().slice(0, 10);

// ---------------------------------------------------------------------------------------------
// Names. GOV.UK shows registered names ("SIEMENS MOBILITY LIMITED"); listings use the name people
// know. Existing listings are matched automatically; these cover employers that are new, or
// that recruit through another organisation (Pfizer hires via Cogent Skills).

type Employer = { name: string; website?: string; sectors?: string[] };

const EMPLOYERS: Record<string, Employer> = {
  "lloyds banking group": { name: "Lloyds Banking Group", sectors: ["Banking & Finance"] },
  "siemens mobility": { name: "Siemens Mobility", sectors: ["Transport & Logistics"] },
  "data developments": { name: "Data Developments", website: "https://www.datadevelopments.co.uk", sectors: ["Technology"] },
  "winscombe eye clinic": { name: "Winscombe Eye Clinic", sectors: ["Healthcare & Life Sciences", "Consumer & Retail"] },
  accenture: { name: "Accenture", sectors: ["Consulting"] },
  stantec: { name: "Stantec", sectors: ["Consulting"] },
  "aj bell": { name: "AJ Bell", website: "https://www.ajbell.co.uk", sectors: ["Banking & Finance"] },
  "astrea academy trust": { name: "Astrea Academy Trust", website: "https://www.astreaacademytrust.org", sectors: ["Education"] },
  "asmpt holding": { name: "ASMPT", website: "https://www.asmpt.com", sectors: ["Engineering", "Technology"] },
  "hassockmoor childcare and out of school club": { name: "Hassockmoor Childcare", sectors: ["Education"] },
  tlt: { name: "TLT", sectors: ["Law"] },
  "cct worldwide": { name: "CCT Worldwide", website: "https://www.cctworldwide.com", sectors: ["Transport & Logistics"] },
  "iti operations": { name: "ITI", website: "https://www.iti.co.uk", sectors: ["Engineering", "Defence & Aerospace"] },
  "cogent ssc": { name: "Pfizer", website: "https://www.pfizer.co.uk", sectors: ["Healthcare & Life Sciences"] },
  caterpillar: { name: "Caterpillar", website: "https://www.caterpillar.com", sectors: ["Engineering"] },
  capula: { name: "Capula", website: "https://www.capula.co.uk", sectors: ["Engineering", "Energy & Utilities"] },
  "richard jackson": { name: "Richard Jackson", website: "https://www.richardjackson.co.uk", sectors: ["Construction & Property", "Consulting"] },
  "forestry commission": { name: "Forestry Commission", website: "https://www.gov.uk/government/organisations/forestry-commission", sectors: ["Public Sector"] },
  jacobs: { name: "Jacobs", website: "https://www.jacobs.com", sectors: ["Engineering", "Consulting"] },
  "ove arup and partners international": { name: "Arup", sectors: ["Engineering", "Consulting"] },
  "exley optician": { name: "Exley Optician", sectors: ["Healthcare & Life Sciences", "Consumer & Retail"] },
  "amazon services": { name: "Amazon", sectors: ["Technology"] },
  "morgan sindall infrastructure": { name: "Morgan Sindall Infrastructure", website: "https://www.morgansindallinfrastructure.com", sectors: ["Construction & Property"] },
  "laing o rourke services": { name: "Laing O'Rourke", website: "https://www.laingorourke.com", sectors: ["Construction & Property"] },
  "watson farley and williams": { name: "Watson Farley & Williams", website: "https://www.wfw.com", sectors: ["Law"] },
  "smith consult": { name: "Smith Consult", sectors: ["Construction & Property", "Engineering"] },
  // Devonport Royal Dockyard and Babcock Integrated Technology are Babcock companies.
  "devonport royal dockyard": { name: "Babcock International", sectors: ["Defence & Aerospace"] },
  "babcock integrated technology": { name: "Babcock International", sectors: ["Defence & Aerospace"] },
  "asmpt smt": { name: "ASMPT", website: "https://www.asmpt.com", sectors: ["Engineering", "Technology"] },
  "allianz global corporate and specialty ag": { name: "Allianz Commercial", website: "https://commercial.allianz.com", sectors: ["Insurance"] },
};

const PROVIDERS: Record<string, string> = {
  "development manager": "The Development Manager",
  "abdo college of education": "ABDO College",
  "university of kent part of london and south east university group":
    "University of Kent (Part of London and South East University Group)",
  "cu apprenticeships better futures": "Cu Apprenticeships (Better Futures)",
  "lincoln bishop university": "Lincoln Bishop University",
  "staffordshire university": "University of Staffordshire",
  "university of keele": "Keele University",
};

// Training course → the sector it trains for. Employers add their industry on top (EMPLOYERS).
const COURSE_SECTORS: [RegExp, string[]][] = [
  [/solicitor|paralegal|legal/i, ["Law"]],
  [/teacher|teaching|early years|careers (adviser|advisor|development)/i, ["Education"]],
  [/accountan|taxation|audit/i, ["Accounting & Audit"]],
  [/financial services|investment|banking|insurance/i, ["Banking & Finance"]],
  [/digital and technology|software|data scien|cyber|machine learning|network engineer|digital user|computer/i, ["Technology"]],
  [/digital market|journalis|broadcast/i, ["Creative & Media"]],
  [/marketing/i, ["Business & Management"]],
  [/building services|civil engineer|structural/i, ["Engineering", "Construction & Property"]],
  [/surveyor|construction|quantity|geospatial|site manage/i, ["Construction & Property"]],
  [/engineer|manufacturing|electro|electronic|mechanical|systems|product design|process and plant|nuclear/i, ["Engineering"]],
  [/scientist|laboratory|optician|optical|pharma|healthcare|nurs/i, ["Healthcare & Life Sciences"]],
  [/supply chain|logistic|transport|rail/i, ["Transport & Logistics"]],
  [/environmental practitioner|ecolog/i, ["Consulting"]],
  [/project manag|project control|chartered manager|business|sales|leadership|operations/i, ["Business & Management"]],
  [/retail|food/i, ["Consumer & Retail"]],
];

// ---------------------------------------------------------------------------------------------
// Fetching

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get(url: string, file: string): Promise<string> {
  if (CACHED && fs.existsSync(file) && fs.statSync(file).size > 0) return fs.readFileSync(file, "utf8");
  await sleep(1000);
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  const html = await res.text();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  return html;
}

async function liveVacancies(): Promise<string[]> {
  const ids = new Set<string>();
  const first = await get(SEARCH, path.join(CACHE, "search", "1.html"));
  const total = Number((first.match(/([\d,]+) results?/) ?? [])[1]?.replace(/,/g, "") ?? 0);
  const pages = Math.max(1, Math.ceil(total / 10));
  for (let p = 1; p <= pages; p++) {
    const html = p === 1 ? first : await get(`${SEARCH}&pageNumber=${p}`, path.join(CACHE, "search", `${p}.html`));
    for (const m of html.matchAll(/href="\/apprenticeship\/(VAC\d+)"/g)) ids.add(m[1]);
  }
  console.log(`GOV.UK: ${total} results across ${pages} pages, ${ids.size} unique vacancies`);
  return [...ids];
}

// ---------------------------------------------------------------------------------------------
// Parsing a vacancy page into lines of text, then reading fields from labelled sections.

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ");

function toLines(html: string): string[] {
  const main = html.slice(Math.max(0, html.indexOf("<main")));
  return decode(main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "\n"))
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function section(lines: string[], start: string, ends: string[]): string[] {
  const i = lines.indexOf(start);
  if (i < 0) return [];
  const out: string[] = [];
  for (const l of lines.slice(i + 1)) {
    if (ends.includes(l)) break;
    out.push(l);
  }
  return out;
}

const after = (lines: string[], label: string) => lines[lines.indexOf(label) + 1] ?? null;

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
function isoDate(text: string | null): string | null {
  const m = text?.match(/(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})/i);
  if (!m) return null;
  return `${m[3]}-${String(MONTHS.indexOf(m[2].toLowerCase()) + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}

const SMALL = new Set(["of", "and", "the", "for", "at", "upon", "in", "on", "to", "with", "de", "la", "le"]);
const ACRONYMS = new Set(["uk", "bpp", "qa", "abdo", "cu", "ucl", "lsbu", "nhs", "it", "llp"]);
function titleCase(s: string): string {
  return s
    .toLowerCase()
    .split(/(\s+|-)/)
    .map((w, i) =>
      ACRONYMS.has(w) ? w.toUpperCase() : i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1),
    )
    .join("")
    .replace(/\bSt\. /g, "St ");
}

/** "SIEMENS MOBILITY LIMITED" → "siemens mobility", for matching names across sources. */
const nameKey = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\(u\.?k\.?\)|\bu\.k\.?\b|\buk\b/g, " ")
    .replace(/\b(the|limited|ltd|llp|plc|group plc|holdings?)\b/g, (w) => (w === "holding" || w === "holdings" ? "holding" : " "))
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^the /, "");

const slug = (s: string) =>
  // "AtkinsRéalis" → "atkinsrealis" and "Laing O'Rourke" → "laing-orourke".
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const COUNTIES = ["west berkshire", "kent", "surrey", "staffordshire", "dorset", "essex", "hampshire", "berkshire", "somerset", "cheshire", "lancashire", "yorkshire", "devon", "cornwall", "norfolk", "suffolk", "wiltshire", "cambridgeshire", "oxfordshire", "gloucestershire", "derbyshire", "nottinghamshire", "leicestershire", "lincolnshire", "cumbria", "durham", "northumberland", "shropshire", "warwickshire", "worcestershire", "herefordshire", "hertfordshire", "bedfordshire", "buckinghamshire", "northamptonshire", "suffolk", "west sussex", "east sussex", "sussex"];
const isCounty = (s: string) => COUNTIES.includes(s.toLowerCase());
/** "Chippenham Wiltshire" → "Chippenham". */
const dropCounty = (s: string) => {
  const c = COUNTIES.find((c) => s.toLowerCase().endsWith(` ${c}`));
  return c ? s.slice(0, -(c.length + 1)).trim() : s;
};
const POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i;

function locations(lines: string[]): string[] {
  const where = section(lines, "Where you'll work", ["Training"]);
  if (where.some((l) => /recruiting nationally/i.test(l))) return [];
  // Several sites: "1 Centenary Way, Birmingham, B3 3AY"
  const multi = where.filter((l) => l.includes(",") && POSTCODE.test(l.split(",").at(-1)!.trim()));
  const towns = multi.length
    ? multi.map((l) => l.split(",").map((p) => p.trim()).at(-2)!)
    : (() => {
        const pc = where.findIndex((l) => POSTCODE.test(l));
        if (pc < 1) return [];
        // The line before the postcode is the town, unless it's a county ("Sandwich / Kent / CT13 9ND").
        let town = where[pc - 1].split(",")[0].trim();
        if (isCounty(town) && pc >= 2) town = where[pc - 2].split(",").at(-1)!.trim();
        return [town];
      })();
  return [...new Set(towns.map((t) => titleCase(dropCounty(t))))].sort();
}

function salary(wage: string | null) {
  const nums = [...(wage ?? "").matchAll(/£([\d,]+(?:\.\d+)?)/g)].map((m) => Math.round(Number(m[1].replace(/,/g, ""))));
  const ageBased = /depending on your age|depending on age/i.test(wage ?? "");
  if (!nums.length) return { salary: null, salaryMax: null, note: /competitive/i.test(wage ?? "") ? "Competitive" : null };
  if (/first year/i.test(wage ?? "")) return { salary: nums[0], salaryMax: null, note: "First-year pay; may rise with your age" };
  return {
    salary: nums[0],
    salaryMax: nums[1] ?? null,
    note: ageBased ? "Apprentice minimum wage or above, depending on age" : null,
  };
}

/** "GCSE in:" / "English (grade 4 - 9)" → "GCSE: English (4 - 9)". Essential qualifications only. */
function requirements(lines: string[]): string[] {
  const block = section(lines, "Essential qualifications", [
    "Desirable qualifications",
    "Skills",
    "Share if you have other relevant qualifications and industry experience. The apprenticeship can be adjusted to reflect what you already know.",
  ]);
  const out: string[] = [];
  let kind = "";
  for (const l of block) {
    const head = l.match(/^(.*) in:$/);
    if (head) {
      kind = head[1].replace(/^UCAS (P|p)oints$/, "UCAS points");
      continue;
    }
    const item = l.replace(/\(grade (.*)\)$/i, "($1)").replace(/\(Grade /, "(");
    out.push(kind ? `${kind}: ${item}` : item);
  }
  return out;
}

function sectorsFor(course: string, title: string, employer: Employer): string[] {
  const fromCourse = COURSE_SECTORS.find(([re]) => re.test(course))?.[1] ?? COURSE_SECTORS.find(([re]) => re.test(title))?.[1] ?? [];
  return [...new Set([...fromCourse, ...(employer.sectors ?? [])])].slice(0, 3);
}

/** Title without the noise, for the filename: "Level 6, Marketing Apprentice" → "marketing". */
function slugTitle(title: string, company: string, towns: string[]): string {
  const firstWord = company.split(" ")[0];
  let t = title
    .replace(/job posting title/i, "")
    // "Early Years Teacher – Hassockmoor Childcare & Out of School Club": drop the employer part.
    .replace(new RegExp(`\\s[–-]\\s[^–-]*\\b${firstWord}\\b.*$`, "i"), " ")
    .replace(/\((level \d|funded level \d apprenticeship|[^)]*llp[^)]*)\)/gi, " ")
    .replace(/\blevel \d\b\s*,?/gi, " ")
    .replace(/\b20\d\d\s*-?\s*(20\d\d)?\b/g, " ")
    .replace(/\b(degree|apprentice(ship)?|apprentices)\b/gi, " ")
    .replace(new RegExp(`\\b${company}\\b`, "gi"), " ");
  for (const town of towns) {
    t = t.replace(new RegExp(`\\b${town}\\b`, "gi"), " ").replace(new RegExp(`\\b${town.split(" ")[0]}\\b`, "gi"), " ");
  }
  return slug(t) || "degree-apprenticeship";
}

// ---------------------------------------------------------------------------------------------

type Existing = { file: string; id: string; company: string; qualification: string; locations: string[]; vac: string | null };

function existingRoles(): Existing[] {
  return fs
    .readdirSync(ROLES)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data } = matter(fs.readFileSync(path.join(ROLES, f), "utf8"));
      const vac = `${data.apply_url} ${data.source_url}`.match(/VAC\d{10}/)?.[0] ?? null;
      return { file: f, id: f.replace(/\.md$/, ""), company: data.company, qualification: data.qualification ?? "", locations: data.locations ?? [], vac };
    });
}

const yamlString = (s: string | null) => (s === null ? "null" : JSON.stringify(s));
const yamlList = (xs: string[]) => `[${xs.map((x) => JSON.stringify(x)).join(", ")}]`;
const formatDay = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

async function main() {
  const existing = existingRoles();
  const known = new Map(existing.filter((e) => e.vac).map((e) => [e.vac!, e]));
  const companyByKey = new Map(existing.map((e) => [nameKey(e.company), e.company]));
  const websiteByCompany = new Map<string, string>();
  for (const f of fs.readdirSync(ROLES)) {
    const { data } = matter(fs.readFileSync(path.join(ROLES, f), "utf8"));
    if (data.company_website) websiteByCompany.set(data.company, data.company_website);
  }
  const providerByKey = new Map<string, string>();
  for (const f of fs.readdirSync(ROLES)) {
    const { data } = matter(fs.readFileSync(path.join(ROLES, f), "utf8"));
    if (data.training_provider) providerByKey.set(nameKey(data.training_provider), data.training_provider);
  }

  const live = await liveVacancies();
  const liveSet = new Set(live);
  const fresh = live.filter((v) => !known.has(v));
  const gone = existing.filter((e) => e.vac && !liveSet.has(e.vac));

  const taken = new Set(existing.map((e) => e.id));
  const warnings: string[] = [];
  const reposts: string[] = [];
  let written = 0;

  for (const vac of fresh) {
    const html = await get(`${BASE}/apprenticeship/${vac}`, path.join(CACHE, "vacancy", `${vac}.html`));
    const lines = toLines(html);
    const h1 = decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) ?? [])[1]?.replace(/<[^>]+>/g, "") ?? "");
    const title = h1.replace(/^job posting title\s*/i, "").replace(/\s+,/g, ",").replace(/\s+/g, " ").trim();
    const rawEmployer = lines[1];
    const key = nameKey(rawEmployer);
    const known = EMPLOYERS[key];
    const company = known?.name ?? companyByKey.get(key) ?? titleCase(rawEmployer.replace(/\b(limited|ltd|plc)\b\.?/gi, "").trim());
    if (!known && !companyByKey.has(key)) warnings.push(`${vac}: new employer "${rawEmployer}" → "${company}" (add to EMPLOYERS)`);
    const employer: Employer = { ...known, name: company };

    const course = section(lines, "Training course", ["Hours", "Understanding apprenticeship levels (opens in new tab)"])[0] ?? "";
    const level = /level 7/i.test(course) ? 7 : 6;
    const qualification = course.replace(/\(level (\d)\)/i, "(Level $1)") || null;
    const rawProvider = after(lines, "Training provider");
    const providerKey = rawProvider ? nameKey(rawProvider) : "";
    const provider = rawProvider ? (PROVIDERS[providerKey] ?? providerByKey.get(providerKey) ?? titleCase(rawProvider.replace(/\b(limited|ltd)\b/gi, "").trim())) : null;
    if (rawProvider && !PROVIDERS[providerKey] && !providerByKey.has(providerKey)) warnings.push(`${vac}: new provider "${rawProvider}" → "${provider}"`);

    const towns = locations(lines);
    const pay = salary(after(lines, "Wage"));
    const req = requirements(lines);
    const hours = lines.find((l) => /hours?( \d+ minutes)? a week$/.test(l)) ?? null;
    const positions = after(lines, "Positions available");
    const duration = after(lines, "Duration");
    const starts = isoDate(after(lines, "Start date"));
    const opens = isoDate(lines.find((l) => l.startsWith("Posted on")) ?? null);
    const closes = isoDate(lines.find((l) => l.startsWith("Closes")) ?? null);
    const sectors = sectorsFor(course, title, employer);
    if (sectors.length === 0) warnings.push(`${vac}: no sector for course "${course}"`);
    const website =
      employer.website ??
      websiteByCompany.get(company) ??
      (html.match(/About this employer[\s\S]*?href="(https?:\/\/[^"]+)"/)?.[1] ?? null)?.replace(/^http:/, "https:") ??
      null;

    // A re-advert of a listing whose own GOV.UK page has gone: update that file rather than add a duplicate.
    const repost = gone.find(
      (e) => e.company === company && e.qualification.toLowerCase() === (qualification ?? "").toLowerCase() &&
        (towns.length === 0 || e.locations.some((l) => towns.includes(l))),
    );
    if (repost) {
      reposts.push(`${repost.file} was re-advertised as ${vac}`);
      if (WRITE) {
        const p = path.join(ROLES, repost.file);
        const text = fs
          .readFileSync(p, "utf8")
          .replaceAll(repost.vac!, vac)
          .replace(/^locations: .*$/m, `locations: ${yamlList(towns.length ? towns : repost.locations)}`)
          .replace(/^closes: .*$/m, `closes: ${closes ?? "null"}`)
          .replace(/^last_verified: .*$/m, `last_verified: ${TODAY}`);
        fs.writeFileSync(p, text);
      }
      gone.splice(gone.indexOf(repost), 1);
      console.log(`↻ ${repost.id}  re-advertised as ${vac}`);
      continue;
    }

    const year = starts?.slice(0, 4) ?? String(new Date().getFullYear() + 1);
    const where = towns.length === 1 ? slug(towns[0]) : towns.length > 1 ? "multiple-locations" : "uk";
    const base = `${slug(company)}-${slugTitle(title, company, towns)}-${where}-${year}`;
    let id = base;
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
    taken.add(id);

    const eligibility = req.length ? req.join("; ").slice(0, 200) : null;
    const url = `${BASE}/apprenticeship/${vac}`;
    const lead = `A Level ${level} ${(qualification ?? "degree").replace(/ \(Level \d\)$/, "").toLowerCase()} apprenticeship with ${company}${provider ? `, studying with ${provider}` : ""}.${key === "cogent ssc" ? " The vacancy is advertised on GOV.UK by Cogent Skills (Cogent SSC Limited) for Pfizer." : ""}`;
    const body = [
      lead,
      "",
      "## Key facts",
      "",
      ...[
        starts && `- **Start date:** ${formatDay(starts)}`,
        duration && `- **Duration:** ${duration}`,
        hours && `- **Hours:** ${hours}`,
        positions && `- **Positions:** ${positions}`,
        qualification && `- **Training course:** ${qualification}`,
      ].filter(Boolean),
      ...(req.length ? ["", "## Entry requirements", "", ...req.map((r) => `- ${r}`)] : []),
      "",
      "## How to apply",
      "",
      "Apply through GOV.UK Find an apprenticeship. After signing in, you'll finish your application on the employer's website.",
    ].join("\n");

    const file = `---
title: ${yamlString(title)}
company: ${yamlString(company)}
company_website: ${yamlString(website)}
level: ${level}
sectors: ${yamlList(sectors)}
locations: ${yamlList(towns)}
salary: ${pay.salary ?? "null"}
salary_max: ${pay.salaryMax ?? "null"}
salary_note: ${yamlString(pay.note)}
duration: ${yamlString(duration)}
eligibility: ${yamlString(eligibility)}
qualification: ${yamlString(qualification)}
training_provider: ${yamlString(provider)}
opens: ${opens ?? "null"}
closes: ${closes ?? "null"}
starts: ${starts ?? "null"}
apply_url: "${url}"
source_url: "${url}"
added: ${TODAY}
last_verified: ${TODAY}
---

${body}
`;
    console.log(`+ ${id}  [${sectors.join(", ")}]  ${pay.salary ?? pay.note ?? "-"}  closes ${closes}`);
    if (WRITE) {
      fs.writeFileSync(path.join(ROLES, `${id}.md`), file);
      written++;
    }
  }

  console.log(`\n${fresh.length} vacancies not yet listed, ${reposts.length} of them re-posts; ${WRITE ? `${written} files written` : "run with --write to add them"}.`);
  if (reposts.length) console.log(`\nRe-posts${WRITE ? " (updated)" : ""}:\n  ${reposts.join("\n  ")}`);
  if (warnings.length) console.log(`\nCheck:\n  ${warnings.join("\n  ")}`);
  // Listings GOV.UK no longer shows while ours still say open: the employer closed applications
  // early. The old advert page states the real closing date, so record it.
  const stillOpen = gone.filter((e) => {
    const { data } = matter(fs.readFileSync(path.join(ROLES, e.file), "utf8"));
    const closes = data.closes instanceof Date ? data.closes.toISOString().slice(0, 10) : data.closes;
    return !closes || closes >= TODAY;
  });
  console.log(`\n${gone.length} listed vacancies are no longer on GOV.UK; ${stillOpen.length} of those closed early:`);
  for (const e of stillOpen) {
    const html = await get(`${BASE}/apprenticeship/${e.vac}`, path.join(CACHE, "closed", `${e.vac}.html`));
    const closedOn = isoDate(decode(html).match(/closed on ([^.<]+)/i)?.[1] ?? null);
    console.log(`  ${e.file}  ${closedOn ? `closed ${closedOn}` : "closing date not shown: check by hand"}`);
    if (WRITE && closedOn) {
      const p = path.join(ROLES, e.file);
      const text = fs
        .readFileSync(p, "utf8")
        .replace(/^closes: .*$/m, `closes: ${closedOn}`)
        .replace(/^last_verified: .*$/m, `last_verified: ${TODAY}`);
      fs.writeFileSync(p, text);
    }
  }
}

await main();
