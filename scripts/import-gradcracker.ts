// Finds degree apprenticeships advertised on Gradcracker (gradcracker.com) by employers that
// aren't listed yet, mostly ones that recruit on their own sites rather than GOV.UK, and drafts
// a content/roles/*.md file for each programme.
//
//   bun scripts/import-gradcracker.ts           report only
//   bun scripts/import-gradcracker.ts --write   write the drafted files
//   bun scripts/import-gradcracker.ts --cached  reuse pages already downloaded to .cache/gradcracker
//
// Gradcracker is used to discover roles and read their facts (deadline, pay, location). Listings
// link to the employer's own careers page to apply (EMPLOYERS below), with the Gradcracker advert
// as source_url. Descriptions are written fresh, never copied. Its robots.txt is respected: the
// /out apply redirects are never fetched. Requests are spaced two seconds apart.
// Review the drafts before merging, especially level, qualification and training provider.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const ROLES = path.join(ROOT, "content", "roles");
const CACHE = path.join(ROOT, ".cache", "gradcracker");
const SEARCH = "https://www.gradcracker.com/search/all-disciplines/degree-apprenticeships";
const UA = "Mozilla/5.0 (compatible; apprenticetrack-import; +https://apprenticetrack.org)";

const args = new Set(process.argv.slice(2));
const WRITE = args.has("--write");
const CACHED = args.has("--cached");
const TODAY = new Date().toISOString().slice(0, 10);

// ---------------------------------------------------------------------------------------------
// Employers: the name we list them under, their site, their careers page (apply_url) and the
// industry sectors they add on top of the course's own. Employers not here are reported, not added.

type Employer = { name: string; website: string; careers: string; sectors: string[] };

const EMPLOYERS: Record<string, Employer> = {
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
const COURSE_SECTORS: [RegExp, string[]][] = [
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

// ---------------------------------------------------------------------------------------------

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get(url: string, file: string): Promise<string> {
  if (CACHED && fs.existsSync(file) && fs.statSync(file).size > 0) return fs.readFileSync(file, "utf8");
  await sleep(2000);
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  const html = await res.text();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  return html;
}

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ").replace(/&rsquo;/g, "’").replace(/&mdash;/g, "—").replace(/&ndash;/g, "–");

const toLines = (html: string) =>
  decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "\n"))
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

type Card = { id: string; employer: string; title: string; sub: string; url: string; deadline: string; salary: string; location: string; starting: string };

async function cards(): Promise<Card[]> {
  const out: Card[] = [];
  for (let page = 1; page < 50; page++) {
    // Past the last page Gradcracker answers 404 (it used to return an empty page).
    const html = await get(page === 1 ? SEARCH : `${SEARCH}?page=${page}`, path.join(CACHE, "search", `${page}.html`)).catch((e: Error) => {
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

// ---------------------------------------------------------------------------------------------
// Reading facts

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
function deadline(text: string): string | null {
  const m = text.match(/(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2})\w*,? (\d{4})/i);
  return m ? `${m[3]}-${String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}` : null;
}

type Pay = { salary: number | null; salaryMax: number | null; note: string | null };

function salary(text: string): Pay {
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
function locations(text: string): { towns: string[]; hybrid: boolean } {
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
const qualification = (sub: string) =>
  sub.replace(/^(to )?(achieve|gain|complete)\s+(an?\s+)?/i, "").replace(/\.$/, "").trim() || null;

/** Level from the qualification and advert text. null means not a degree apprenticeship. */
function level(sub: string, title: string, text: string, scotland: boolean): 6 | 7 | null {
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
function provider(text: string): string | null {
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

function duration(text: string): string | null {
  const words: Record<string, string> = { two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7" };
  const m = text.match(/\b(\d|two|three|four|five|six|seven)[- ]years?\b[^.]{0,40}\b(apprenticeship|programme|program|degree|course)\b/i);
  return m ? `${words[m[1].toLowerCase()] ?? m[1]} years` : null;
}

const sectorsFor = (course: string, employer: Employer) =>
  [...new Set([...(COURSE_SECTORS.find(([re]) => re.test(course))?.[1] ?? []), ...employer.sectors])].slice(0, 3);

const slug = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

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

function slugTitle(title: string, company: string): string {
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

const yamlString = (s: string | null) => (s === null ? "null" : JSON.stringify(s));
const yamlList = (xs: string[]) => `[${xs.map((x) => JSON.stringify(x)).join(", ")}]`;

// ---------------------------------------------------------------------------------------------

type Existing = { id: string; company: string; title: string; qualification: string; locations: string[]; source: string };

const words = (s: string) =>
  new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !/^(apprentice|apprenticeship|degree|level|graduate|programme|the|and|for|with|20\d\d)$/.test(w)));

async function main() {
  const existing: Existing[] = fs
    .readdirSync(ROLES)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data } = matter(fs.readFileSync(path.join(ROLES, f), "utf8"));
      return { id: f.replace(/\.md$/, ""), company: data.company, title: data.title, qualification: data.qualification ?? "", locations: data.locations ?? [], source: data.source_url };
    });
  const listedSources = new Set(existing.map((e) => e.source));
  const taken = new Set(existing.map((e) => e.id));

  const all = await cards();
  const unknown = new Map<string, number>();
  const skipped: string[] = [];
  type Draft = { employer: Employer; title: string; level: 6 | 7; course: string | null; provider: string | null; duration: string | null; towns: string[]; hybrid: boolean; pay: Pay; closes: string | null; rolling: boolean; starting: string; urls: string[] };
  const drafts = new Map<string, Draft>();

  for (const c of all) {
    const employer = EMPLOYERS[c.employer];
    if (!employer) {
      unknown.set(c.employer, (unknown.get(c.employer) ?? 0) + 1);
      continue;
    }
    if (listedSources.has(c.url)) continue;
    if (notUk(c.location) || notUk(c.title)) {
      skipped.push(`${c.employer}: ${c.title} (outside the UK)`);
      continue;
    }
    const { towns, hybrid } = locations(c.location);

    // Already listed (usually via GOV.UK): same employer, overlapping title and place.
    const dup = existing.find((e) => {
      if (e.company !== employer.name) return false;
      const a = words(c.title);
      const shared = [...words(`${e.title} ${e.qualification}`)].filter((w) => a.has(w)).length;
      const place = towns.length === 0 || e.locations.some((l) => towns.includes(l));
      return shared >= 2 && place;
    });
    if (dup) continue;

    const html = await get(c.url, path.join(CACHE, "detail", `${c.id}.html`));
    // The advert body: from the job title's second appearance (the first is the breadcrumb) on,
    // so the site's navigation ("For Universities", "Company Hubs") isn't read as content.
    const lines = toLines(html);
    const firstTitle = lines.indexOf(c.title);
    const start = lines.indexOf(c.title, firstTitle + 1);
    const text = lines.slice(start > 0 ? start : firstTitle > 0 ? firstTitle : 0).join(" ");
    const scotland = /scotland|glasgow|edinburgh|aberdeen|dundee|rosyth|livingston/i.test(c.location);
    const lvl = level(c.sub, c.title, text, scotland);
    if (!lvl) {
      skipped.push(`${c.employer}: ${c.title} (not Level 6 or 7)`);
      continue;
    }
    if (/flying start/i.test(c.title) && /accounting/i.test(`${c.title} ${c.sub}`)) {
      skipped.push(`${c.employer}: ${c.title} (a university degree with placements, not an apprenticeship)`);
      continue;
    }

    const title = programmeTitle(c.title, towns);
    const pay = salary(c.salary);
    const key = `${employer.name}|${title.toLowerCase()}|${lvl}`;
    const d = drafts.get(key);
    const closes = deadline(c.deadline);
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
      course: qualification(c.sub),
      provider: provider(text),
      duration: duration(text),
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
    const base = `${slug(d.employer.name)}-${slugTitle(d.title, d.employer.name)}-${where}-${year}`;
    let id = base;
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
    taken.add(id);

    const sectors = sectorsFor(`${d.course ?? ""} ${d.title}`, d.employer);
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
  if (unknown.size) console.log(`\nEmployers without an EMPLOYERS entry (not added):\n  ${[...unknown].map(([e, n]) => `${e} (${n})`).join("\n  ")}`);
}

await main();
