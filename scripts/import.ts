// Finds Level 6 and 7 apprenticeships that aren't listed yet and drafts a content/roles/*.md file for
// each one. Two sources: GOV.UK Find an apprenticeship, and Gradcracker for employers that recruit
// on their own sites.
//
//   bun run import                 report only, from every source
//   bun run import govuk           one source: govuk or gradcracker
//   bun run import --write         write the drafted files. For GOV.UK, also point re-posts at their new
//                                  advert, update closing dates that have moved, and set the real
//                                  closing date on vacancies closed early
//   bun run import --cached        reuse pages already downloaded to .cache
//
// Always review the drafted files before merging (names, sectors, locations, level, provider).
//
// This file: shared helpers, then a section per source. To add a source, write its import function
// and add it to SOURCES at the end.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const ROLES = path.join(ROOT, "content", "roles");
const CACHE = path.join(ROOT, ".cache");
const UA = "Mozilla/5.0 (compatible; apprenticetrack-import; +https://apprenticetrack.org)";

const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const CACHED = args.includes("--cached");
const TODAY = new Date().toISOString().slice(0, 10);

// ---------------------------------------------------------------------------------------------
// Shared helpers

type Employer = { name: string; website?: string; sectors?: string[] };
type SectorRules = [RegExp, string[]][];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Downloads a page after waiting `delay` ms, and keeps a copy in .cache. */
async function get(url: string, file: string, delay: number): Promise<string> {
  const cached = path.join(CACHE, file);
  if (CACHED && fs.existsSync(cached) && fs.statSync(cached).size > 0) return fs.readFileSync(cached, "utf8");
  await sleep(delay);
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  const html = await res.text();
  fs.mkdirSync(path.dirname(cached), { recursive: true });
  fs.writeFileSync(cached, html);
  return html;
}

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ").replace(/&rsquo;/g, "’").replace(/&mdash;/g, "—").replace(/&ndash;/g, "–");

/** The page's text, one line per element. */
const toLines = (html: string) =>
  decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "\n"))
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const MONTH = MONTHS.join("|");
const toIso = (year: string, month: string, day: string) =>
  `${year}-${String(MONTHS.indexOf(month.toLowerCase()) + 1).padStart(2, "0")}-${day.padStart(2, "0")}`;

const slug = (s: string) =>
  // "AtkinsRéalis" → "atkinsrealis" and "Laing O'Rourke" → "laing-orourke".
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[.'’]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const yamlString = (s: string | null) => (s === null ? "null" : JSON.stringify(s));
const yamlList = (xs: string[]) => `[${xs.map((x) => JSON.stringify(x)).join(", ")}]`;

/** Sectors from the first text a rule matches, then the employer's own. At most three. */
function sectorsFor(rules: SectorRules, texts: string[], employer: Employer): string[] {
  const match = texts.map((t) => rules.find(([re]) => re.test(t))?.[1]).find(Boolean) ?? [];
  return [...new Set([...match, ...(employer.sectors ?? [])])].slice(0, 3);
}

type Existing = { file: string; id: string; company: string; title: string; qualification: string; locations: string[]; source: string; vac: string | null };

/** Every role already listed. `vac` is its GOV.UK vacancy reference, if it has one. */
function existingRoles(): Existing[] {
  return fs
    .readdirSync(ROLES)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data } = matter(fs.readFileSync(path.join(ROLES, f), "utf8"));
      const vac = `${data.apply_url} ${data.source_url}`.match(/VAC\d{10}/)?.[0] ?? null;
      return { file: f, id: f.replace(/\.md$/, ""), company: data.company, title: data.title, qualification: data.qualification ?? "", locations: data.locations ?? [], source: data.source_url, vac };
    });
}

// ---------------------------------------------------------------------------------------------
// GOV.UK Find an apprenticeship
//
// Content is Crown copyright, published under the Open Government Licence. Requests are spaced a
// second apart. Unknown employers and providers are flagged, and get an entry below.

const GOVUK = "https://www.findapprenticeship.service.gov.uk";
const GOVUK_SEARCH = `${GOVUK}/apprenticeships?sort=AgeAsc&levelIds=6&levelIds=7`;

// Names. GOV.UK shows registered names ("SIEMENS MOBILITY LIMITED"); listings use the name people
// know. Existing listings are matched automatically; these cover employers that are new, or
// that recruit through another organisation (Pfizer hires via Cogent Skills).

const GOVUK_EMPLOYERS: Record<string, Employer> = {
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
  "babcock mission critical services": { name: "Babcock International", sectors: ["Defence & Aerospace"] },
  "leonardo mw": { name: "Leonardo", sectors: ["Defence & Aerospace"] },
  "r a b consultants": { name: "RAB Consultants", sectors: ["Consulting"] },
  cummins: { name: "Cummins", sectors: ["Engineering"] },
  "vital energi": { name: "Vital Energi", sectors: ["Energy & Utilities"] },
  teledyne: { name: "Teledyne", sectors: ["Engineering", "Defence & Aerospace"] },
  "assure technical": { name: "Assure Technical", sectors: ["Technology"] },
  "rhotic media": { name: "Rhotic Media", sectors: ["Creative & Media"] },
  gnt: { name: "GNT", sectors: ["Consumer & Retail"] },
  "troup bywaters anders": { name: "Troup Bywaters + Anders", sectors: ["Engineering", "Construction & Property"] },
  innospec: { name: "Innospec", sectors: ["Engineering"] },
  noveum: { name: "Noveum", sectors: ["Engineering"] },
  lubrizol: { name: "Lubrizol", sectors: ["Engineering"] },
  "hollis global": { name: "Hollis", sectors: ["Construction & Property"] },
  "fisher care group": { name: "Fisher Care Group", sectors: ["Healthcare & Life Sciences"] },
  "e on": { name: "E.ON", website: "https://www.eonenergy.com", sectors: ["Energy & Utilities"] },
  "magnum icc": { name: "The Magnum Ice Cream Company", website: "https://corporate.magnumicecream.com", sectors: ["Consumer & Retail"] },
  "ve3 global": { name: "VE3", sectors: ["Technology"] },
  monaghans: { name: "Monaghans", sectors: ["Construction & Property"] },
  "clegg construction": { name: "Clegg Construction", sectors: ["Construction & Property"] },
};

// Cogent Skills advertises for several life science employers, named at the end of the title:
// "Analytical Scientist Apprentice - Viatris". Pfizer (above) is the default.
const COGENT_EMPLOYERS: Record<string, Employer> = {
  viatris: { name: "Viatris", website: "https://www.viatris.com", sectors: ["Healthcare & Life Sciences"] },
  asymchem: { name: "Asymchem", website: "https://www.asymchem.com", sectors: ["Healthcare & Life Sciences"] },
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
  "bpp professional education": "BPP University",
  "kaplan financial": "Kaplan",
};

// Vacancies that a listing from another source already covers, where the titles or sites differ too
// much to match automatically: vacancy reference → listing.
const COVERED: Record<string, string> = {
  VAC2000068599: "accenture-career-changer-equivalent-ai-engineer-multiple-locations-2027",
  VAC2000068600: "accenture-career-changer-equivalent-ai-engineer-multiple-locations-2027",
  VAC2000068142: "haskoning-transport-planning-peterborough-2027",
  VAC2000060482: "leonardo-electronics-engineering-multiple-locations-2027",
  VAC2000069087: "leonardo-electronics-engineering-multiple-locations-2027",
  // Rolls-Royce names the site (Raynesway, Annesley) where the listing names the town.
  VAC2000068777: "rolls-royce-nuclear-submarines-software-engineering-derby-2027",
  VAC2000068834: "rolls-royce-nuclear-submarines-business-management-derby-2027",
  VAC2000068842: "rolls-royce-nuclear-submarines-project-management-derby-2027",
  VAC2000069265: "rolls-royce-nuclear-submarines-non-destructive-testing-derby-2027",
  VAC2000069289: "rolls-royce-manufacturing-engineering-annesley-2027",
  // Babcock advertised these twice, a week or less apart, with identical text.
  VAC2000068898: "babcock-international-building-services-engineer-plymouth-2027",
  VAC2000068899: "babcock-international-control-systems-plymouth-2027-2",
  VAC2000068901: "babcock-international-process-and-plant-engineer-plymouth-2027-2",
  VAC2000068911: "babcock-international-electronic-and-communication-engineering-bristol-2027",
};

// Training course → the sector it trains for. Employers add their industry on top (GOVUK_EMPLOYERS).
const GOVUK_SECTORS: SectorRules = [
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
  [/geoscien|materials science/i, ["Engineering"]],
  [/scientist|laboratory|optician|optical|pharma|healthcare|nurs/i, ["Healthcare & Life Sciences"]],
  [/supply chain|logistic|transport|rail/i, ["Transport & Logistics"]],
  [/environmental practitioner|ecolog/i, ["Consulting"]],
  [/project manag|project control|chartered manager|business|sales|leadership|operations/i, ["Business & Management"]],
  [/retail|food/i, ["Consumer & Retail"]],
];

/** Every live vacancy and its closing date. */
async function liveVacancies(): Promise<Map<string, string | null>> {
  const ids = new Map<string, string | null>();
  const first = await get(GOVUK_SEARCH, "govuk/search/1.html", 1000);
  const total = Number((first.match(/([\d,]+) results?/) ?? [])[1]?.replace(/,/g, "") ?? 0);
  const pages = Math.max(1, Math.ceil(total / 10));
  let read = 0;
  for (let p = 1; p <= pages; p++) {
    const html = p === 1 ? first : await get(`${GOVUK_SEARCH}&pageNumber=${p}`, `govuk/search/${p}.html`, 1000);
    // Split into one chunk per result, so each closing date is read from its own vacancy.
    for (const card of html.split(/(?=href="\/apprenticeship\/VAC\d+")/).slice(1)) {
      read++;
      ids.set(card.match(/VAC\d+/)![0], isoDate(card.match(/Closes[^<]*/)?.[0] ?? null));
    }
  }
  console.log(`GOV.UK: ${total} results across ${pages} pages, ${ids.size} unique vacancies`);
  // A blocked or redesigned page must not look like every vacancy closing at once. (A vacancy in
  // several towns is one result per town, so count results, not vacancies.)
  if (read === 0 || read < total * 0.9) throw new Error(`Only read ${read} of ${total} results: has the GOV.UK page changed?`);
  return ids;
}

// Parsing a vacancy page into lines of text, then reading fields from labelled sections.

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

export function isoDate(text: string | null): string | null {
  const m = text?.match(new RegExp(`(\\d{1,2}) (${MONTH}) (\\d{4})`, "i"));
  return m ? toIso(m[3], m[2], m[1]) : null;
}

const SMALL = new Set(["of", "and", "the", "for", "at", "upon", "in", "on", "to", "with", "de", "la", "le"]);
const ACRONYMS = new Set(["uk", "bpp", "qa", "abdo", "cu", "ucl", "lsbu", "nhs", "it", "llp"]);
export function titleCase(s: string): string {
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

const COUNTIES = ["west berkshire", "kent", "surrey", "staffordshire", "dorset", "essex", "hampshire", "berkshire", "somerset", "cheshire", "lancashire", "yorkshire", "devon", "cornwall", "norfolk", "suffolk", "wiltshire", "cambridgeshire", "oxfordshire", "gloucestershire", "derbyshire", "nottinghamshire", "leicestershire", "lincolnshire", "cumbria", "durham", "northumberland", "shropshire", "warwickshire", "worcestershire", "herefordshire", "hertfordshire", "bedfordshire", "buckinghamshire", "northamptonshire", "suffolk", "west sussex", "east sussex", "sussex"];
const isCounty = (s: string) => COUNTIES.includes(s.toLowerCase());
/** "Chippenham Wiltshire" → "Chippenham". */
const dropCounty = (s: string) => {
  const c = COUNTIES.find((c) => s.toLowerCase().endsWith(` ${c}`));
  return c ? s.slice(0, -(c.length + 1)).trim() : s;
};
const POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i;

export function govukLocations(lines: string[]): string[] {
  const where = section(lines, "Where you'll work", ["Training"]);
  if (where.some((l) => /recruiting nationally/i.test(l))) return [];
  // Several sites: "1 Centenary Way, Birmingham, B3 3AY"
  const multi = where.filter((l) => l.includes(",") && POSTCODE.test(l.split(",").at(-1)!.trim()));
  const towns = multi.length
    ? multi.map((l) => {
        // "..., Dartford, Kent, DA2 6SN": step over the county.
        const parts = l.split(",").map((p) => p.trim());
        return isCounty(parts.at(-2)!) ? parts.at(-3)! : parts.at(-2)!;
      })
    : (() => {
        const pc = where.findIndex((l) => POSTCODE.test(l));
        if (pc < 1) return [];
        // The line before the postcode is the town, unless it's a county ("Sandwich / Kent / CT13 9ND").
        let town = where[pc - 1].split(",")[0].trim();
        if (isCounty(town) && pc >= 2) town = where[pc - 2].split(",").at(-1)!.trim();
        return [town];
      })();
  // A bracketed county split on its comma leaves "Scotland)", which isn't a town.
  return [...new Set(towns.filter((t) => t && !t.includes(")")).map((t) => titleCase(dropCounty(t)).replace(/^Stockton on Tees$/, "Stockton-on-Tees")))].sort();
}

export function govukSalary(wage: string | null) {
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

/** Title without the noise, for the filename: "Level 6, Marketing Apprentice" → "marketing". */
function govukSlugTitle(title: string, company: string, towns: string[]): string {
  const firstWord = company.split(" ")[0];
  let t = title
    .replace(/job posting title/i, "")
    // "Early Years Teacher – Hassockmoor Childcare & Out of School Club": drop the employer part.
    .replace(new RegExp(`\\s[–-]\\s[^–-]*\\b${firstWord}\\b.*$`, "i"), " ")
    .replace(/\((level \d|funded level \d apprenticeship|[^)]*llp[^)]*)\)/gi, " ")
    .replace(/\b(level \d|l\d)\b\s*,?/gi, " ")
    .replace(/\b20\d\d\s*-?\s*(20\d\d)?\b/g, " ")
    .replace(/\b(degree|apprentice(ship)?|apprentices)\b/gi, " ")
    .replace(new RegExp(`\\b${company}\\b`, "gi"), " ");
  for (const town of towns) {
    t = t.replace(new RegExp(`\\b${town.replace(/-/g, "[- ]")}\\b`, "gi"), " ").replace(new RegExp(`\\b${town.split(" ")[0]}\\b`, "gi"), " ");
  }
  return slug(t) || "degree-apprenticeship";
}

/** The words that identify a programme: "Project Management Degree Apprenticeship - Derby, UK" → "derby management project". */
export function programmeKey(title: string, drop: string[] = []): string {
  const noise = new Set(["uk", "level", "degree", "apprentice", "apprenticeship", "apprenticeships", "programme", "and", "the", "in", "6", "7"]);
  for (const w of drop.flatMap((d) => slug(d).split("-"))) noise.add(w);
  return [...new Set(slug(title).split("-").filter((w) => !noise.has(w) && !/^20\d\d$/.test(w)))].sort().join(" ");
}

const formatDay = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

async function importGovuk() {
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
  const fresh = [...live.keys()].filter((v) => !known.has(v) && !COVERED[v]);
  const gone = existing.filter((e) => e.vac && !live.has(e.vac));

  const taken = new Set(existing.map((e) => e.id));
  const warnings: string[] = [];
  const reposts: string[] = [];
  const matched: string[] = [];
  let written = 0;

  for (const vac of fresh) {
    const html = await get(`${GOVUK}/apprenticeship/${vac}`, `govuk/vacancy/${vac}.html`, 1000);
    const lines = toLines(html.slice(Math.max(0, html.indexOf("<main"))));
    const h1 = decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) ?? [])[1]?.replace(/<[^>]+>/g, "") ?? "");
    const title = h1.replace(/^job posting title\s*/i, "").replace(/\s+,/g, ",").replace(/\s+/g, " ").trim();
    const rawEmployer = lines[1];
    const key = nameKey(rawEmployer);
    const known = (key === "cogent ssc" && COGENT_EMPLOYERS[nameKey(title.split(" - ").at(-1)!)]) || GOVUK_EMPLOYERS[key];
    const company = known?.name ?? companyByKey.get(key) ?? titleCase(rawEmployer.replace(/\b(limited|ltd|plc)\b\.?/gi, "").trim());
    if (!known && !companyByKey.has(key)) warnings.push(`${vac}: new employer "${rawEmployer}" → "${company}" (add to GOVUK_EMPLOYERS)`);
    const employer: Employer = { ...known, name: company };

    const course = section(lines, "Training course", ["Hours", "Understanding apprenticeship levels (opens in new tab)"])[0] ?? "";
    const level = /level 7/i.test(course) ? 7 : 6;
    const qualification = course.replace(/\(level (\d)\)/i, "(Level $1)") || null;
    const rawProvider = after(lines, "Training provider");
    const providerKey = rawProvider ? nameKey(rawProvider) : "";
    const provider = rawProvider ? (PROVIDERS[providerKey] ?? providerByKey.get(providerKey) ?? titleCase(rawProvider.replace(/\b(limited|ltd)\b/gi, "").trim())) : null;
    if (rawProvider && !PROVIDERS[providerKey] && !providerByKey.has(providerKey)) warnings.push(`${vac}: new provider "${rawProvider}" → "${provider}"`);

    const towns = govukLocations(lines);
    const pay = govukSalary(after(lines, "Wage"));
    const req = requirements(lines);
    const hours = lines.find((l) => /hours?( \d+ minutes)? a week$/.test(l)) ?? null;
    const positions = after(lines, "Positions available");
    const duration = after(lines, "Duration");
    const starts = isoDate(after(lines, "Start date"));
    const opens = isoDate(lines.find((l) => l.startsWith("Posted on")) ?? null);
    const closes = isoDate(lines.find((l) => l.startsWith("Closes")) ?? null);
    const sectors = sectorsFor(GOVUK_SECTORS, [course, title], employer);
    if (sectors.length === 0) warnings.push(`${vac}: no sector for course "${course}"`);
    const website =
      employer.website ??
      websiteByCompany.get(company) ??
      // The last mention is the section itself; the first is the contents menu.
      (html.slice(html.lastIndexOf("About this employer")).match(/^[\s\S]*?href="(https?:\/\/(?!\w+(?:\.\w+)*\.gov\.uk|dferesearch)[^"]+)"/)?.[1] ?? null)?.replace(/^http:/, "https:") ??
      null;

    const intake = starts?.slice(0, 4);
    const sameProgramme = (e: Existing) => {
      if (e.company !== company || (intake && /20\d\d/.test(e.id) && !e.id.includes(intake))) return false;
      // Either the titles match with their towns in, or they match without them and the places overlap.
      if (programmeKey(e.title) === programmeKey(title) && e.locations.length === 1 && programmeKey(title) !== programmeKey(title, towns)) return true;
      return (
        programmeKey(e.title, e.locations) === programmeKey(title, towns) &&
        (towns.length === 0 || e.locations.some((l) => towns.includes(l)))
      );
    };

    // Already listed from the employer's site or another job board: keep that listing (and its link
    // to the employer) and take the dates from GOV.UK, rather than add a duplicate.
    const other = existing.find((e) => !e.vac && sameProgramme(e));
    if (other) {
      other.vac = vac;
      matched.push(`${other.file} is also ${vac}`);
      if (WRITE) {
        const p = path.join(ROLES, other.file);
        const text = fs
          .readFileSync(p, "utf8")
          .replace(/^closes: .*$/m, `closes: ${closes ?? "null"}`)
          .replace(/^starts: null$/m, `starts: ${starts ?? "null"}`)
          .replace(/^source_url: .*$/m, `source_url: "${GOVUK}/apprenticeship/${vac}"`)
          .replace(/^last_verified: .*$/m, `last_verified: ${TODAY}`)
          .replace(/advert on (Gradcracker|HigherIn)/, "advert on GOV.UK Find an apprenticeship");
        fs.writeFileSync(p, text);
      }
      console.log(`= ${other.id}  also on GOV.UK as ${vac}`);
      continue;
    }

    // A re-advert of a listing whose own GOV.UK page has gone: update that file rather than add a duplicate.
    const repost = gone.find(sameProgramme);
    if (repost) {
      reposts.push(`${repost.file} was re-advertised as ${vac}`);
      if (WRITE) {
        const p = path.join(ROLES, repost.file);
        const text = fs
          .readFileSync(p, "utf8")
          .replaceAll(repost.vac!, vac)
          .replace(/^locations: .*$/m, `locations: ${yamlList(towns.length ? towns : repost.locations)}`)
          .replace(/^salary: .*$/m, `salary: ${pay.salary ?? "null"}`)
          .replace(/^salary_max: .*$/m, `salary_max: ${pay.salaryMax ?? "null"}`)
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
    const base = `${slug(company)}-${govukSlugTitle(title, company, towns)}-${where}-${year}`;
    let id = base;
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
    taken.add(id);

    const eligibility = req.length ? req.join("; ").slice(0, 200) : null;
    const url = `${GOVUK}/apprenticeship/${vac}`;
    const lead = `A Level ${level} ${(qualification ?? "degree").replace(/ \(Level \d\)$/, "").toLowerCase()} apprenticeship with ${company}${provider ? `, studying with ${provider}` : ""}.${key === "cogent ssc" ? ` The vacancy is advertised on GOV.UK by Cogent Skills (Cogent SSC Limited) for ${company}.` : ""}`;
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

  console.log(`\n${fresh.length} vacancies not yet listed, ${reposts.length} of them re-posts and ${matched.length} already listed from another source; ${WRITE ? `${written} files written` : "run with --write to add them"}.`);
  if (reposts.length) console.log(`\nRe-posts${WRITE ? " (updated)" : ""}:\n  ${reposts.join("\n  ")}`);
  if (matched.length) console.log(`\nListed from another source${WRITE ? " (updated)" : ""}:\n  ${matched.join("\n  ")}`);
  if (warnings.length) console.log(`\nCheck:\n  ${warnings.join("\n  ")}`);
  // Still advertised, but the employer has moved the closing date.
  console.log("\nClosing date changed:");
  for (const e of existing) {
    const closes = e.vac && known.has(e.vac) ? live.get(e.vac) : null;
    if (!closes) continue;
    const p = path.join(ROLES, e.file);
    const text = fs.readFileSync(p, "utf8");
    const listed = text.match(/^closes: (.*)$/m)?.[1];
    if (listed === closes) continue;
    console.log(`  ${e.file}  ${listed} → ${closes}`);
    if (WRITE) fs.writeFileSync(p, text.replace(/^closes: .*$/m, `closes: ${closes}`).replace(/^last_verified: .*$/m, `last_verified: ${TODAY}`));
  }
  // Listings GOV.UK no longer shows while ours still say open: the employer closed applications
  // early. The old advert page states the real closing date, so record it.
  const stillOpen = gone.filter((e) => {
    const { data } = matter(fs.readFileSync(path.join(ROLES, e.file), "utf8"));
    const closes = data.closes instanceof Date ? data.closes.toISOString().slice(0, 10) : data.closes;
    return !closes || closes >= TODAY;
  });
  console.log(`\n${gone.length} listed vacancies are no longer on GOV.UK; ${stillOpen.length} of those closed early:`);
  for (const e of stillOpen) {
    const html = await get(`${GOVUK}/apprenticeship/${e.vac}`, `govuk/closed/${e.vac}.html`, 1000);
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

// ---------------------------------------------------------------------------------------------
// Gradcracker
//
// Used to discover roles and read their facts (deadline, pay, location). Listings link to the
// employer's own careers page to apply, with the Gradcracker advert as source_url. Descriptions are
// written fresh, never copied. Its robots.txt is respected: the /out apply redirects are never
// fetched. Requests are spaced two seconds apart.

const GRADCRACKER_SEARCH = "https://www.gradcracker.com/search/all-disciplines/degree-apprenticeships";

// Employers: the name we list them under, their site, their careers page (apply_url) and the
// industry sectors they add on top of the course's own. Employers not here are reported, not added.

type GradcrackerEmployer = Employer & { website: string; careers: string };

const GRADCRACKER_EMPLOYERS: Record<string, GradcrackerEmployer> = {
  "Lift Schools": { name: "Lift Schools", website: "https://www.liftschools.org", careers: "https://careers.liftschools.org/initial-teacher-training-your-application-and-eligibility", sectors: ["Education"] },
  "AtkinsRéalis": { name: "AtkinsRéalis", website: "https://www.atkinsrealis.com", careers: "https://careers.atkinsrealis.com/en/early-careers/uk/apprentices", sectors: ["Engineering", "Consulting"] },
  GRAHAM: { name: "GRAHAM", website: "https://www.graham.co.uk", careers: "https://graham.co.uk/careers/graham-academy/apprenticeships", sectors: ["Construction & Property"] },
  Arup: { name: "Arup", website: "https://www.arup.com", careers: "https://www.arup.com/careers/early-careers/apprenticeships/", sectors: ["Engineering", "Consulting"] },
  Leonardo: { name: "Leonardo", website: "https://uk.leonardo.com", careers: "https://uk.leonardo.com/en/people/apprenticeships", sectors: ["Defence & Aerospace"] },
  Barclays: { name: "Barclays", website: "https://home.barclays", careers: "https://search.jobs.barclays/apprenticeships", sectors: ["Banking & Finance"] },
  "Farrans Construction": { name: "Farrans", website: "https://farrans.com", careers: "https://farrans.com/apprenticeships", sectors: ["Construction & Property"] },
  AECOM: { name: "AECOM", website: "https://aecom.com", careers: "https://aecom.com/careers/graduate-and-early-careers/uk-ireland/", sectors: ["Engineering", "Consulting"] },
  MBDA: { name: "MBDA", website: "https://www.mbda-systems.com", careers: "https://careers.mbda-systems.com/united-kingdom/", sectors: ["Defence & Aerospace"] },
  "Mott MacDonald": { name: "Mott MacDonald", website: "https://www.mottmac.com", careers: "https://www.mottmac.com/careers/uk-apprenticeships", sectors: ["Engineering", "Consulting"] },
  "Transport for London": { name: "Transport for London", website: "https://tfl.gov.uk", careers: "https://tfl.gov.uk/corporate/careers/", sectors: ["Transport & Logistics", "Public Sector"] },
  "Deutsche Bank": { name: "Deutsche Bank", website: "https://www.db.com", careers: "https://careers.db.com/students-graduates/search-programmes", sectors: ["Banking & Finance"] },
  Airbus: { name: "Airbus", website: "https://www.airbus.com", careers: "https://www.airbus.com/en/careers/students-and-graduates/apprentices/apprenticeships-in-the-united-kingdom", sectors: ["Defence & Aerospace"] },
  "Balfour Beatty": { name: "Balfour Beatty", website: "https://www.balfourbeatty.com", careers: "https://www.balfourbeatty.com/careers/early-careers/apprentices", sectors: ["Construction & Property"] },
  "Mace Construct": { name: "Mace", website: "https://www.macegroup.com", careers: "https://careers.macegroup.com/gb/en/apprentices", sectors: ["Construction & Property", "Consulting"] },
  CGI: { name: "CGI", website: "https://www.cgi.com/uk", careers: "https://www.cgi.com/uk/en-gb/careers/early-careers/degree-apprenticeship", sectors: ["Technology", "Consulting"] },
  "Colas Rail": { name: "Colas Rail", website: "https://www.colasrail.co.uk", careers: "https://colasrail.co.uk/apprenticeships", sectors: ["Transport & Logistics", "Construction & Property"] },
  EY: { name: "EY", website: "https://www.ey.com/en_uk", careers: "https://www.ey.com/en_uk/careers/students/programmes/schools", sectors: ["Accounting & Audit", "Consulting"] },
  "Slaughter and May": { name: "Slaughter and May", website: "https://www.slaughterandmay.com", careers: "https://www.slaughterandmay.com/careers/early-careers/solicitor-apprenticeship-programme/", sectors: ["Law"] },
  "White & Case": { name: "White & Case", website: "https://www.whitecase.com", careers: "https://www.whitecase.com/careers/locations/uk/early-careers/our-offer/solicitor-apprenticeships", sectors: ["Law"] },
  BDO: { name: "BDO", website: "https://www.bdo.co.uk", careers: "https://careers.bdo.co.uk/school-leavers", sectors: ["Accounting & Audit"] },
  "Oliver Wyman": { name: "Oliver Wyman", website: "https://www.oliverwyman.com", careers: "https://www.oliverwyman.com/careers.html", sectors: ["Consulting"] },
  PwC: { name: "PwC", website: "https://www.pwc.co.uk", careers: "https://www.pwc.co.uk/careers/early-careers/our-programmes/flying-start-degrees.html", sectors: ["Accounting & Audit", "Consulting"] },
  "Heidelberg Materials": { name: "Heidelberg Materials", website: "https://www.heidelbergmaterials.co.uk", careers: "https://www.careers.heidelbergmaterials.co.uk/en/apprenticeships", sectors: ["Construction & Property", "Engineering"] },
  "Herbert Smith Freehills Kramer": { name: "Herbert Smith Freehills Kramer", website: "https://www.hsfkramer.com", careers: "https://careers.hsfkramer.com/global/en/early-careers", sectors: ["Law"] },
  Haskoning: { name: "Haskoning", website: "https://www.haskoning.com", careers: "https://www.haskoning.com/en/careers", sectors: ["Engineering", "Consulting"] },
  Bristows: { name: "Bristows", website: "https://www.bristows.com", careers: "https://www.bristows.com/careers/solicitorapprenticeships", sectors: ["Law"] },
  "Bird & Bird": { name: "Bird & Bird", website: "https://www.twobirds.com", careers: "https://www.twobirds.com/en/careers/united-kingdom/early-careers/solicitor-apprenticeship-programme", sectors: ["Law"] },
  // Already listed from GOV.UK; these add programmes they only advertise elsewhere.
  Accenture: { name: "Accenture", website: "https://www.accenture.com/gb-en", careers: "https://www.accenture.com/gb-en/careers/local/apprenticeships", sectors: ["Technology", "Consulting"] },
  Babcock: { name: "Babcock International", website: "https://www.babcockinternational.com", careers: "https://www.babcockinternational.com/careers/early-careers/", sectors: ["Defence & Aerospace"] },
  Thales: { name: "Thales", website: "https://www.thalesgroup.com", careers: "https://www.thalesgroup.com/en/countries/europe/united-kingdom/careers/early-careers", sectors: ["Defence & Aerospace"] },
  "Lloyds Banking Group": { name: "Lloyds Banking Group", website: "https://www.lloydsbankinggroup.com", careers: "https://www.lloydsbankinggroup.com/careers/apprenticeships.html", sectors: ["Banking & Finance"] },
  Morrisons: { name: "Morrisons", website: "https://www.morrisons-corporate.com", careers: "https://www.morrisons.jobs/early-careers/", sectors: ["Consumer & Retail"] },
  "Turner & Townsend": { name: "Turner & Townsend", website: "https://www.turnerandtownsend.com", careers: "https://www.turnerandtownsend.com/careers/work-with-us/early-careers/united-kingdom-apprenticeship-programme/", sectors: ["Construction & Property", "Consulting"] },
  Costain: { name: "Costain", website: "https://www.costain.com", careers: "https://www.costain.com/careers/early-careers/apprenticeships/", sectors: ["Construction & Property", "Engineering"] },
  "PA Consulting Group": { name: "PA Consulting", website: "https://www.paconsulting.com", careers: "https://www.paconsulting.com/careers/early-careers/uk-apprenticeships", sectors: ["Consulting"] },
  Siemens: { name: "Siemens", website: "https://www.siemens.com", careers: "https://www.siemens.com/en-gb/company/jobs/early-career-programs/apprenticeships-uk/", sectors: ["Engineering"] },
  "Rolls-Royce": { name: "Rolls-Royce", website: "https://www.rolls-royce.com", careers: "https://careers.rolls-royce.com/en/students-and-graduates/united-kingdom/apprenticeships-and-school-leavers", sectors: ["Engineering", "Defence & Aerospace"] },
};

// Course or title → the sector the training is for (first match wins).
const GRADCRACKER_SECTORS: SectorRules = [
  [/solicitor|\bllb\b|\blaw\b|legal/i, ["Law"]],
  [/teacher|teaching|qts|pgce/i, ["Education"]],
  [/accountan|accounting|\bmacc\b|audit|tax/i, ["Accounting & Audit"]],
  [/banking|finance|financial/i, ["Banking & Finance"]],
  [/digital and technology|software|data|cyber|\bai\b|technology|developer|computing/i, ["Technology"]],
  [/building services|civil|structural|railway engineering/i, ["Engineering", "Construction & Property"]],
  [/surveyor|surveying|construction|quantity|site manag|planner|built environment|design coordinator/i, ["Construction & Property"]],
  [/engineer|mechatronic|electrical|electronic|mechanical|manufactur|aerospace|systems/i, ["Engineering"]],
  [/transport planning|supply chain|logistic|rail/i, ["Transport & Logistics"]],
  [/environment|sustainab/i, ["Energy & Utilities"]],
  [/project manag|business|management|operations|analyst|consult/i, ["Business & Management"]],
  [/retail/i, ["Consumer & Retail"]],
];

type Card = { id: string; employer: string; title: string; sub: string; url: string; deadline: string; salary: string; location: string; starting: string };

async function gradcrackerAdverts(): Promise<Card[]> {
  const out: Card[] = [];
  for (let page = 1; page < 50; page++) {
    // Past the last page Gradcracker answers 404 (it used to return an empty page).
    const html = await get(page === 1 ? GRADCRACKER_SEARCH : `${GRADCRACKER_SEARCH}?page=${page}`, `gradcracker/search/${page}.html`, 2000).catch((e: Error) => {
      if (page > 1 && e.message.startsWith("404 ")) return "";
      throw e;
    });
    const found = [...html.matchAll(/<article\s+wire:key="(\d+)"\s+data-search-result[\s\S]*?<\/article>/g)];
    if (found.length === 0) break;
    for (const [a, id] of found) {
      const url = a.match(/href="(https:\/\/www\.gradcracker\.com\/hub\/\d+\/[^/]+\/degree-apprenticeship\/\d+\/[^"]+)"/)?.[1];
      if (!url) continue;
      const lines = toLines(a);
      const field = (name: string) => lines[lines.indexOf(name) + 1] ?? "";
      out.push({
        id,
        url,
        employer: decode(a.match(/alt="([^"]+)"/)?.[1] ?? ""),
        title: toLines(a.match(/<h2[\s\S]*?<\/h2>/)?.[0] ?? "").join(" "),
        sub: toLines(a.match(/<h3[\s\S]*?<\/h3>/)?.[0] ?? "").join(" "),
        deadline: lines.includes("Deadline") ? field("Deadline") : "",
        salary: lines.includes("Salary") ? field("Salary") : "",
        location: lines.includes("Location") ? field("Location") : "",
        starting: lines.includes("Starting") ? field("Starting") : "",
      });
    }
  }
  console.log(`Gradcracker: ${out.length} degree apprenticeship adverts`);
  return out;
}

// Reading facts

function gradcrackerDate(text: string): string | null {
  const m = text.match(new RegExp(`(${MONTH}) (\\d{1,2})\\w*,? (\\d{4})`, "i"));
  return m ? toIso(m[3], m[1], m[2]) : null;
}

type Pay = { salary: number | null; salaryMax: number | null; note: string | null };

function gradcrackerSalary(text: string): Pay {
  const nums = [...text.matchAll(/£\s?([\d,]{4,})/g)].map((m) => Number(m[1].replace(/,/g, "")));
  if (!nums.length) return { salary: null, salaryMax: null, note: /competitive/i.test(text) ? "Competitive" : null };
  const simple = /^£[\d,]+( - £[\d,]+)?$/.test(text.trim());
  return {
    salary: nums[0],
    salaryMax: nums[1] && nums[1] > nums[0] ? nums[1] : null,
    note: simple ? null : text.length <= 120 ? text.replace(/\.$/, "") : `${text.slice(0, 117).trimEnd()}…`,
  };
}

/** The Republic of Ireland: "Ireland" or "Co. Monaghan", but not Northern Ireland. */
const notUk = (s: string) => /\bco\. [a-z]+/i.test(s) || (/\bireland\b/i.test(s) && !/northern ireland/i.test(s));
const REGIONS = new Set(["scotland", "wales", "northern ireland", "england", "greater manchester"]);

const TOWN_NAMES: Record<string, string> = {
  "Greater Manchester": "Manchester",
  "Newcastle-upon-Tyne": "Newcastle upon Tyne",
  Newcastle: "Newcastle upon Tyne",
};

/** "Rosyth (Dunfermline, Scotland)" → ["Rosyth"]; "Cambridge, Croydon, London and Manchester" → four. */
function gradcrackerLocations(text: string): { towns: string[]; hybrid: boolean } {
  const hybrid = /\(hybrid\)/i.test(text);
  const clean = text.replace(/\((hybrid)\)/gi, "").trim();
  if (/various|multiple|nationwide|uk wide|across the uk/i.test(clean)) return { towns: [], hybrid };
  const towns = clean
    .split(/,| and | \/ /)
    .map((t) => t.replace(/\(.*?\)/g, "").replace(/\(.*$/, "").trim())
    .filter((t) => t && !REGIONS.has(t.toLowerCase()))
    // Adverts sometimes use non-breaking hyphens ("Newcastle‑upon‑Tyne"); match the directory's spelling.
    .map((t) => t.replace(/[\u2010\u2011]/g, "-"))
    .map((t) => TOWN_NAMES[t] ?? t);
  return { towns: [...new Set(towns)], hybrid };
}

/** The qualification line, e.g. "To achieve a BEng (Hons) in Aerospace Engineering." → "BEng (Hons) in Aerospace Engineering". */
const qualificationFrom = (sub: string) =>
  sub.replace(/^(to )?(achieve|gain|complete)\s+(an?\s+)?/i, "").replace(/\.$/, "").trim() || null;

/** Level from the qualification and advert text. null means not a degree apprenticeship. */
function degreeLevel(sub: string, title: string, text: string, scotland: boolean): 6 | 7 | null {
  const q = `${sub} ${title}`;
  if (/higher apprenticeship|cipd certificate|level 8/i.test(q)) return null;
  if (/level 6/i.test(q)) return 6; // "Level 6 Degree, or Level 7 Master's": list at the entry level.
  if (/level 7|solicitor|\bllb\b|\bmacc\b|master'?s|\bmsc\b|\bmeng\b|\bsqe\b/i.test(q)) return 7;
  if (/\bma\b/i.test(q)) return scotland ? 6 : 7; // A Scottish MA is an undergraduate degree.
  if (/level 6|degree|\bbsc\b|\bbeng\b|\bba\b|graduate apprenticeship|pgce|qts/i.test(q)) return 6;
  // Nothing in the title: read the advert. Level 3 to 5 only (HNC, HND, Higher Apprenticeship) is out.
  if (/level 6|degree apprenticeship|\bbsc\b|\bbeng\b|graduate apprenticeship|honours degree/i.test(text)) return 6;
  if (/level 7|solicitor apprentice/i.test(text)) return 7;
  return null;
}

// Provider names as existing listings write them (and fixes for typos in adverts).
const PROVIDER_ALIASES: Record<string, string> = {
  "Watt University": "Heriot-Watt University",
  "Heriot Watt University": "Heriot-Watt University",
  "Robert Gordan University": "Robert Gordon University",
  "Queen Mary University": "Queen Mary University of London",
  "Northeastern University": "Northeastern University - London",
  BPP: "BPP University",
};

/** The most-mentioned university or provider in the advert, if one clearly stands out. */
function likelyProvider(text: string): string | null {
  const counts = new Map<string, number>();
  for (const m of text.matchAll(/\b(University of (?:the )?[A-Z][a-z]+(?: [A-Z][a-z]+)?|(?:[A-Z][a-z]+(?:-[A-Z][a-z]+)? ){1,2}University|BPP|QA Ltd|Multiverse|University College London)\b/g)) {
    const bare = m[1].replace(/^(The|At|With|And|Our|A|Top|Leading|Partner|Local) /, "");
    const name = PROVIDER_ALIASES[bare] ?? bare;
    if (name === "University") continue;
    if (/Universities|^(Degree|Apprenticeship|Training|Partner|Open|The|Corporate|Our|Your) University$/.test(name)) continue;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  return ranked.length === 1 || (ranked.length > 1 && ranked[0][1] > ranked[1][1]) ? ranked[0][0] : null;
}

function likelyDuration(text: string): string | null {
  const words: Record<string, string> = { two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7" };
  const m = text.match(/\b(\d|two|three|four|five|six|seven)[- ]years?\b[^.]{0,40}\b(apprenticeship|programme|program|degree|course)\b/i);
  return m ? `${words[m[1].toLowerCase()] ?? m[1]} years` : null;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Title without its town, so one programme advertised in several cities becomes one listing. */
function programmeTitle(title: string, towns: string[]): string {
  let t = title.replace(/[\u2010\u2011]/g, "-");
  // Also the town's first word: an advert titled "Newcastle" is located in "Newcastle upon Tyne".
  for (const town of towns.flatMap((x) => [x, x.split(" ")[0]])) {
    t = t.replace(new RegExp(`\\s*[-–]?\\s*\\b${escapeRe(town)}\\b\\s*[-–]?\\s*`, "i"), " ");
  }
  return t.replace(/\s+/g, " ").replace(/^[-–\s]+|[-–\s]+$/g, "").trim();
}

function gradcrackerSlugTitle(title: string, company: string): string {
  const s = slug(
    title
      .replace(/graham academy\s*[-–]\s*/i, "")
      .replace(/\((initial teacher training|apprentice(ship)?|graduate apprenticeship|degree apprenticeship)\)/gi, " ")
      .replace(/[-–]\s*apprenticeship route/i, " ")
      .replace(/\b20\d\d\b/g, " ")
      .replace(/\b(degree|apprentice(ship)?s?|programme|level \d( & \d)?)\b/gi, " ")
      .replace(new RegExp(`\\b${escapeRe(company)}\\b`, "gi"), " "),
  );
  return s || "degree-apprenticeship";
}

const words = (s: string) =>
  new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !/^(apprentice|apprenticeship|degree|level|graduate|programme|the|and|for|with|20\d\d)$/.test(w)));

async function importGradcracker() {
  const existing = existingRoles();
  const listedSources = new Set(existing.map((e) => e.source));
  const taken = new Set(existing.map((e) => e.id));

  const all = await gradcrackerAdverts();
  const unknown = new Map<string, number>();
  const skipped: string[] = [];
  type Draft = { employer: GradcrackerEmployer; title: string; level: 6 | 7; course: string | null; provider: string | null; duration: string | null; towns: string[]; hybrid: boolean; pay: Pay; closes: string | null; rolling: boolean; starting: string; urls: string[] };
  const drafts = new Map<string, Draft>();

  for (const c of all) {
    const employer = GRADCRACKER_EMPLOYERS[c.employer];
    if (!employer) {
      unknown.set(c.employer, (unknown.get(c.employer) ?? 0) + 1);
      continue;
    }
    if (listedSources.has(c.url)) continue;
    if (notUk(c.location) || notUk(c.title)) {
      skipped.push(`${c.employer}: ${c.title} (outside the UK)`);
      continue;
    }
    const { towns, hybrid } = gradcrackerLocations(c.location);

    // Already listed (usually via GOV.UK): same employer, overlapping title and place.
    const dup = existing.find((e) => {
      if (e.company !== employer.name) return false;
      const a = words(c.title);
      const shared = [...words(`${e.title} ${e.qualification}`)].filter((w) => a.has(w)).length;
      const place = towns.length === 0 || e.locations.some((l) => towns.includes(l));
      return shared >= 2 && place;
    });
    if (dup) continue;

    const html = await get(c.url, `gradcracker/detail/${c.id}.html`, 2000);
    // The advert body: from the job title's second appearance (the first is the breadcrumb) on,
    // so the site's navigation ("For Universities", "Company Hubs") isn't read as content.
    const lines = toLines(html);
    const firstTitle = lines.indexOf(c.title);
    const start = lines.indexOf(c.title, firstTitle + 1);
    const text = lines.slice(start > 0 ? start : firstTitle > 0 ? firstTitle : 0).join(" ");
    const scotland = /scotland|glasgow|edinburgh|aberdeen|dundee|rosyth|livingston/i.test(c.location);
    const lvl = degreeLevel(c.sub, c.title, text, scotland);
    if (!lvl) {
      skipped.push(`${c.employer}: ${c.title} (not Level 6 or 7)`);
      continue;
    }
    if (/flying start/i.test(c.title) && /accounting/i.test(`${c.title} ${c.sub}`)) {
      skipped.push(`${c.employer}: ${c.title} (a university degree with placements, not an apprenticeship)`);
      continue;
    }

    const title = programmeTitle(c.title, towns);
    const pay = gradcrackerSalary(c.salary);
    const key = `${employer.name}|${title.toLowerCase()}|${lvl}`;
    const d = drafts.get(key);
    const closes = gradcrackerDate(c.deadline);
    if (d) {
      d.towns = [...new Set([...d.towns, ...towns])].sort();
      d.urls.push(c.url);
      if (pay.salary !== null && (d.pay.salary === null || pay.salary < d.pay.salary)) d.pay = { ...d.pay, salary: pay.salary };
      const hi = pay.salaryMax ?? pay.salary;
      if (hi !== null && hi > (d.pay.salaryMax ?? d.pay.salary ?? 0)) d.pay = { ...d.pay, salaryMax: hi };
      if (closes && (!d.closes || closes > d.closes)) d.closes = closes;
      continue;
    }
    drafts.set(key, {
      employer,
      title,
      level: lvl,
      course: qualificationFrom(c.sub),
      provider: likelyProvider(text),
      duration: likelyDuration(text),
      towns: [...towns].sort(),
      hybrid,
      pay,
      closes,
      rolling: /ongoing|rolling/i.test(c.deadline) || /closed? (early|ahead)|high (applicant )?volume/i.test(text),
      starting: c.starting,
      urls: [c.url],
    });
  }

  let written = 0;
  for (const d of drafts.values()) {
    if (d.closes && d.closes < TODAY) continue;
    const where = d.towns.length === 1 ? slug(d.towns[0]) : d.towns.length > 1 ? "multiple-locations" : "uk";
    const year = d.starting.match(/20\d\d/)?.[0] ?? "2027";
    const base = `${slug(d.employer.name)}-${gradcrackerSlugTitle(d.title, d.employer.name)}-${where}-${year}`;
    let id = base;
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
    taken.add(id);

    const sectors = sectorsFor(GRADCRACKER_SECTORS, [`${d.course ?? ""} ${d.title}`], d.employer);
    const courseName = d.course && !/^(level \d|a level \d|nationally recognised)/i.test(d.course) ? d.course : null;
    const multi = d.urls.length > 1;
    const body = [
      `A Level ${d.level} degree apprenticeship with ${d.employer.name}${courseName ? `, working towards a ${courseName}` : ""}${d.provider ? ` with ${d.provider}` : ""}.`,
      ...(multi ? ["", `${d.employer.name} advertises this programme separately for each location, so check which one suits you before applying.`] : []),
      "",
      "## Key facts",
      "",
      ...[
        d.starting && `- **Start:** ${d.starting}`,
        d.duration && `- **Duration:** ${d.duration}`,
        courseName && `- **Qualification:** ${courseName}`,
        d.pay.note && d.pay.note !== "Competitive" && `- **Pay:** ${d.pay.note}`,
        d.rolling && `- **Deadline:** ${d.closes ? "may close early if there are lots of applicants" : "applications are reviewed as they come in, so apply early"}`,
      ].filter(Boolean),
      "",
      "## How to apply",
      "",
      `Apply on ${d.employer.name}'s careers site. These details come from ${d.employer.name}'s advert${multi ? "s" : ""} on Gradcracker; the careers site has the latest entry requirements and dates.`,
    ].join("\n");

    const file = `---
title: ${yamlString(d.title)}
company: ${yamlString(d.employer.name)}
company_website: ${yamlString(d.employer.website)}
level: ${d.level}
sectors: ${yamlList(sectors)}
locations: ${yamlList(d.towns)}
work_pattern: ${d.hybrid ? '"hybrid"' : "null"}
salary: ${d.pay.salary ?? "null"}
salary_max: ${d.pay.salaryMax ?? "null"}
salary_note: ${yamlString(d.pay.note && d.pay.note.length <= 120 ? d.pay.note : null)}
duration: ${yamlString(d.duration)}
eligibility: null
qualification: ${yamlString(courseName ? courseName.slice(0, 120) : null)}
training_provider: ${yamlString(d.provider)}
opens: null
closes: ${d.closes ?? "null"}
rolling: ${d.rolling}
starts: null
apply_url: ${JSON.stringify(d.employer.careers)}
source_url: ${JSON.stringify(d.urls[0])}
added: ${TODAY}
last_verified: ${TODAY}
---

${body}
`;
    console.log(`+ ${id}  L${d.level} [${sectors.join(", ")}] ${d.towns.length} loc  ${d.pay.salary ?? d.pay.note ?? "-"}  ${d.closes ?? (d.rolling ? "rolling" : "-")}  ${d.provider ?? ""}`);
    if (WRITE) {
      fs.writeFileSync(path.join(ROLES, `${id}.md`), file);
      written++;
    }
  }

  console.log(`\n${drafts.size} programmes not yet listed; ${WRITE ? `${written} files written` : "run with --write to add them"}.`);
  if (skipped.length) console.log(`\nSkipped:\n  ${skipped.join("\n  ")}`);
  if (unknown.size) console.log(`\nEmployers without a GRADCRACKER_EMPLOYERS entry (not added):\n  ${[...unknown].map(([e, n]) => `${e} (${n})`).join("\n  ")}`);
}

// ---------------------------------------------------------------------------------------------

const SOURCES: Record<string, () => Promise<void>> = { govuk: importGovuk, gradcracker: importGradcracker };

async function main() {
  const unknown = args.filter((a) => a !== "--write" && a !== "--cached" && !Object.hasOwn(SOURCES, a));
  if (unknown.length) {
    console.error(`Unknown: ${unknown.join(", ")}\nUsage: bun run import [${Object.keys(SOURCES).join("] [")}] [--write] [--cached]`);
    process.exit(1);
  }
  const chosen = Object.keys(SOURCES).filter((s) => args.includes(s));
  // In turn, so each source sees the files the one before it wrote. One failing doesn't stop the next.
  for (const source of chosen.length ? chosen : Object.keys(SOURCES)) {
    try {
      await SOURCES[source]();
    } catch (error) {
      console.error(`${source} failed:`, error);
      process.exitCode = 1;
    }
  }
}

// Only run when started as a script, so tests can import the parsing helpers.
if (path.basename(process.argv[1] ?? "") === "import.ts") await main();
