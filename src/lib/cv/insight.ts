// CV Insight: a rule-based score out of 100 for a CV in the builder, with suggested rewrites.
// It follows common UK careers advice for school-leaver CVs. It runs in the browser and
// checks the writing's shape (verbs, numbers, length), not whether the content is true or relevant.
import { lines, visibleSections, type Cv } from "@/lib/cv/types";

const ACTION_VERBS = new Set(
  `achieved adapted added advised analysed analyzed answered arranged assessed assisted balanced built calculated captained
  checked coached collaborated contributed completed configured coordinated created debugged delivered demonstrated designed developed
  directed drafted earned edited encouraged engineered ensured established evaluated exceeded explained fixed founded gained
  guided handled helped identified implemented improved increased installed introduced investigated launched led maintained
  managed mentored modelled monitored motivated negotiated operated organised organized painted performed persuaded planned
  practised prepared presented processed produced programmed promoted proposed published raised ran recorded recruited redesigned
  reduced repaired represented researched resolved restocked reviewed saved scheduled served set shadowed shared simplified
  sold solved sorted spoke streamlined supervised supported taught tested tracked trained translated tutored updated used
  trusted volunteered welcomed won wrote serve serves served handle lead run build design develop manage organise train teach coach
  support write create plan test maintain work worked`.split(/\s+/),
);

/** Weak openings. A null `replace` means there's no safe automatic rewrite, only advice. */
const WEAK: { pattern: RegExp; replace: string | null; reason: string }[] = [
  { pattern: /^responsible for \w+ing\b/i, replace: null, reason: "“Responsible for” describes a duty. Start with the action itself, such as “Trained…” or “Managed…”." },
  { pattern: /^responsible for\b/i, replace: "Managed", reason: "“Responsible for” describes a duty, not an achievement. Start with what you did." },
  { pattern: /^(was )?in charge of\b/i, replace: "Led", reason: "“Led” is shorter and stronger." },
  { pattern: /^helped\b/i, replace: null, reason: "“Helped” hides your part. Say exactly what you did, such as “Restocked…” or “Organised…”." },
  { pattern: /^worked on\b/i, replace: "Developed", reason: "“Worked on” is vague: say what you built, changed or delivered." },
  { pattern: /^(was )?involved in\b/i, replace: "Contributed to", reason: "“Involved in” hides your part: say what you contributed." },
  { pattern: /^duties included\b:?\s*/i, replace: null, reason: "List what you achieved, not your duties." },
  { pattern: /^i (am|was|have|had)\b/i, replace: null, reason: "Start with an action verb instead of “I”, and show the quality with an example." },
  { pattern: /^i (?=\w)/i, replace: "", reason: "CVs drop “I” at the start of bullet points." },
];

const CLICHES = [
  "hard-working",
  "hardworking",
  "team player",
  "good communication skills",
  "excellent communication skills",
  "good with computers",
  "works well under pressure",
  "go-getter",
  "think outside the box",
  "passionate about everything",
  "socialising",
  "etc",
];

export type InsightCheck = { label: string; points: number; max: number; detail: string };

export type Rewrite = {
  /** Where the text lives, so "Apply" can replace it. */
  sectionId: string;
  entryId: string | null;
  original: string;
  suggestion: string | null;
  reason: string;
};

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const firstWord = (s: string) => s.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "") ?? "";
const hasNumber = (s: string) => /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|hundred|thousand)\b/i.test(s);
const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function analyseCv(cv: Cv, pages: number) {
  const sections = visibleSections(cv);
  const checks: InsightCheck[] = [];
  const rewrites: Rewrite[] = [];
  const add = (label: string, points: number, max: number, detail: string) =>
    checks.push({ label, points: Math.round(Math.max(0, Math.min(max, points))), max, detail });

  // Contact details.
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cv.email.trim());
  const contactMissing = [!cv.name.trim() && "name", !emailOk && "a valid email", !cv.phone.trim() && "phone number"].filter(Boolean);
  add("Contact details", 10 - contactMissing.length * 4, 10, contactMissing.length ? `Add ${contactMissing.join(", ")}.` : "Name, email and phone are all there.");

  // Personal statement.
  const statement = sections.find((s) => s.kind === "text");
  const statementWords = statement?.kind === "text" ? wordCount(statement.body) : 0;
  add(
    "Personal statement",
    !statement ? 0 : statementWords >= 40 && statementWords <= 160 ? 10 : 5,
    10,
    !statement
      ? "Add 3 or 4 sentences at the top saying who you are, what you offer and the role you want."
      : statementWords < 40
        ? `${statementWords} words: add a little more about what you offer and the role you want.`
        : statementWords > 160
          ? `${statementWords} words: cut it to 150 or fewer. Recruiters skim this in seconds.`
          : `${statementWords} words: a good length. Rewrite it for each employer.`,
  );

  // Education with grades.
  const education = sections.find((s) => /educat|qualif/i.test(s.title));
  const eduText = education?.kind === "entries" ? education.entries.map((e) => `${e.title} ${e.bullets}`).join(" ") : "";
  const hasGrades = /\b([A-E]\*?|[1-9]|predicted|distinction|merit|pass)\b/.test(eduText);
  add(
    "Education and grades",
    !education ? 0 : hasGrades ? 10 : 5,
    10,
    !education ? "Add an Education section: most degree apprenticeships have grade requirements." : hasGrades ? "Grades are shown." : "Show your grades, including predicted A level or BTEC grades.",
  );

  // Experience.
  const entrySections = sections.filter((s) => s.kind === "entries" && s !== education);
  const entries = entrySections.flatMap((s) => (s.kind === "entries" ? s.entries.filter((e) => e.title.trim()) : []));
  add(
    "Experience",
    entries.length >= 2 ? 10 : entries.length * 5,
    10,
    entries.length
      ? `${entries.length} ${entries.length === 1 ? "entry" : "entries"}. Part-time jobs, volunteering, clubs and projects all count.`
      : "Add work experience, volunteering or projects. Anything where you took responsibility counts.",
  );

  // Bullet points: action verbs, numbers, weak openings.
  const bullets = entrySections.flatMap((s) =>
    s.kind === "entries" ? s.entries.flatMap((e) => lines(e.bullets).map((text) => ({ text, sectionId: s.id, entryId: e.id }))) : [],
  );
  const verbStart = bullets.filter((b) => ACTION_VERBS.has(firstWord(b.text)));
  const numbered = bullets.filter((b) => hasNumber(b.text));
  const verbRatio = bullets.length ? verbStart.length / bullets.length : 0;
  const numberRatio = bullets.length ? numbered.length / bullets.length : 0;
  add(
    "Bullets start with action verbs",
    bullets.length ? verbRatio * 15 : 0,
    15,
    !bullets.length
      ? "Add bullet points under your experience saying what you did."
      : `${verbStart.length} of ${bullets.length} start with a verb like “Led”, “Built” or “Trained”.`,
  );
  add(
    "Achievements backed by numbers",
    bullets.length ? Math.min(1, numberRatio / 0.5) * 15 : 0,
    15,
    !bullets.length
      ? "Add bullet points with numbers: how many, how often, how much."
      : `${numbered.length} of ${bullets.length} include a number. Aim for at least half.`,
  );

  for (const b of bullets) {
    const weak = WEAK.find((w) => w.pattern.test(b.text));
    if (weak) {
      const rewritten = weak.replace === null ? null : capitalise(b.text.replace(weak.pattern, weak.replace).trim());
      // Only offer a rewrite that itself starts with an action verb.
      const suggestion = rewritten && ACTION_VERBS.has(firstWord(rewritten)) ? rewritten : null;
      rewrites.push({ sectionId: b.sectionId, entryId: b.entryId, original: b.text, suggestion, reason: weak.reason });
    } else if (!ACTION_VERBS.has(firstWord(b.text))) {
      rewrites.push({ sectionId: b.sectionId, entryId: b.entryId, original: b.text, suggestion: null, reason: "Start with an action verb, such as “Organised”, “Built” or “Served”." });
    } else if (!hasNumber(b.text)) {
      rewrites.push({ sectionId: b.sectionId, entryId: b.entryId, original: b.text, suggestion: null, reason: "Add a number to show scale: how many people, how often, or what changed." });
    }
  }

  // Clichés anywhere on the CV.
  const allText = [cv.headline, ...sections.map((s) => (s.kind === "text" ? s.body : s.kind === "list" ? s.items : s.entries.map((e) => `${e.title} ${e.bullets}`).join(" ")))]
    .join(" ")
    .toLowerCase();
  const cliches = CLICHES.filter((c) => new RegExp(`\\b${c.replace(/[-]/g, "[- ]?")}\\b`).test(allText));
  add(
    "Specific, not generic",
    10 - cliches.length * 4,
    10,
    cliches.length ? `Replace “${cliches.join("”, “")}” with evidence: an example shows it better than a claim.` : "No clichés found.",
  );

  // Skills.
  const skills = sections.find((s) => /skill/i.test(s.title));
  const skillItems = skills?.kind === "list" ? lines(skills.items) : [];
  const specificSkills = skillItems.filter((x) => x.includes(":") || x.includes("(") || wordCount(x) >= 3);
  add(
    "Specific skills",
    !skills ? 0 : skillItems.length && specificSkills.length >= skillItems.length / 2 ? 10 : 5,
    10,
    !skills
      ? "Add a Skills section with specific skills, such as “Excel (formulas and charts)”."
      : specificSkills.length >= skillItems.length / 2
        ? "Skills are specific."
        : "Make skills specific: “Python (school projects)” beats “IT skills”.",
  );

  // Length.
  add("One page", pages <= 1 ? 10 : pages === 2 ? 4 : 0, 10, pages <= 1 ? "Fits on one page." : `${pages} pages: for school leavers, one page is best. Cut older or less relevant detail.`);

  const score = checks.reduce((n, c) => n + c.points, 0);
  return { score, checks, rewrites };
}
