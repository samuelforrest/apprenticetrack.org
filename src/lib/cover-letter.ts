// The cover letter builder's data, example text and rule-based checks. Nothing is saved or sent anywhere.

export type CoverLetter = {
  name: string;
  email: string;
  phone: string;
  location: string;
  date: string;
  /** e.g. "Ms Patel", or blank for "Dear Hiring Manager". */
  recipient: string;
  company: string;
  role: string;
  opening: string;
  whyRole: string;
  whyCompany: string;
  evidence: string;
  closing: string;
};

export type ParagraphKey = "opening" | "whyRole" | "whyCompany" | "evidence" | "closing";

export const PARAGRAPHS: { key: ParagraphKey; label: string; hint: string }[] = [
  { key: "opening", label: "Opening", hint: "Say which role you're applying for and, in one line, why you're a strong fit." },
  { key: "whyRole", label: "Why this apprenticeship", hint: "What draws you to this career and to learning on the job. Link it to something you've done." },
  { key: "whyCompany", label: "Why this company", hint: "Be specific: a project, product, value or piece of news. Generic praise doesn't stand out." },
  { key: "evidence", label: "What you offer", hint: "Two or three skills from the job advert, each backed by a short example from school, work or a hobby." },
  { key: "closing", label: "Closing", hint: "Thank them, restate your enthusiasm and say you'd welcome an interview." },
];

const COMPANY = "[Company]";
const ROLE = "[Role]";

/** Example paragraphs for a role. They read naturally, and the [square brackets] show what to personalise. */
export function exampleParagraphs(company: string, role: string): Pick<CoverLetter, ParagraphKey> {
  const c = company.trim() || COMPANY;
  const r = role.trim() || ROLE;
  return {
    opening: `I'm writing to apply for the ${r} at ${c}. I'm currently studying [your A levels or course], and I'm excited by the chance to build a career while earning a degree.`,
    whyRole: `I've wanted to work in [field] since [moment your interest started, such as a project, placement or club]. A degree apprenticeship suits the way I learn best: putting ideas into practice straight away, with experienced colleagues to learn from.`,
    whyCompany: `I'm particularly drawn to ${c} because of [a specific project, product, value or piece of news]. [Say why it matters to you, and how you'd like to contribute to work like it.]`,
    evidence: `I'd bring [skill from the advert], which I showed when I [short example with a result]. My part-time job at [employer] has also taught me [skill], for example [short example]. I'm used to balancing commitments, which will help me manage work and study together.`,
    closing: `Thank you for considering my application. I'd welcome the chance to discuss how I could contribute to ${c} at interview.`,
  };
}

export function emptyLetter(): CoverLetter {
  return {
    name: "",
    email: "",
    phone: "",
    location: "",
    // Filled in on the client, so the pre-rendered page doesn't carry the build date.
    date: "",
    recipient: "",
    company: "",
    role: "",
    ...exampleParagraphs("", ""),
  };
}

export const today = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export const salutation = (l: CoverLetter) => `Dear ${l.recipient.trim() || "Hiring Manager"},`;

/** "Yours sincerely" when you know their name; "Yours faithfully" is only for "Dear Sir or Madam". */
export const signOff = (l: CoverLetter) => (/sir|madam/i.test(l.recipient) ? "Yours faithfully," : "Yours sincerely,");

export const body = (l: CoverLetter) => PARAGRAPHS.map((p) => l[p.key].trim()).filter(Boolean);

export function plainText(l: CoverLetter) {
  return [salutation(l), ...body(l), `${signOff(l)}\n${l.name}`].join("\n\n");
}

export type LetterCheck = { label: string; ok: boolean; detail: string };

export function checkLetter(l: CoverLetter): LetterCheck[] {
  const text = body(l).join(" ");
  const words = text.split(/\s+/).filter(Boolean).length;
  const placeholders = text.match(/\[[^\]]+\]/g) ?? [];
  const company = l.company.trim();
  return [
    {
      label: "Personalised",
      ok: placeholders.length === 0,
      detail: placeholders.length ? `${placeholders.length} [square bracket] placeholder${placeholders.length === 1 ? "" : "s"} still to fill in.` : "No placeholders left.",
    },
    {
      label: "Length",
      ok: words >= 200 && words <= 400,
      detail: `${words} words. Aim for 250 to 400: about three-quarters of a page.`,
    },
    {
      label: "Names the company",
      ok: !!company && text.toLowerCase().split(company.toLowerCase()).length > 2,
      detail: company ? "Mention the company by name at least twice, so it's clearly written for them." : "Add the company you're applying to.",
    },
    {
      label: "Names the role",
      ok: !!l.role.trim() && text.toLowerCase().includes(l.role.trim().toLowerCase()),
      detail: "Say exactly which role you're applying for in the first paragraph.",
    },
    {
      label: "Specific evidence",
      ok: /\d|for example|for instance|when i/i.test(l.evidence),
      detail: "Back up each skill with an example, ideally with a number or result.",
    },
    {
      label: "Fresh opening",
      ok: !/to whom it may concern|my name is/i.test(text),
      detail: "Avoid “To whom it may concern” and “My name is”: your name is already at the top.",
    },
  ];
}
