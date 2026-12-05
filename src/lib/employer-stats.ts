// Everything an employer page can say from its listings alone, worked out at build time.
// Nothing here depends on today's date; open/closed counts are done in the browser.
import "server-only";

import { getEmployerProfiles } from "@/lib/employer-profiles";
import { formatSalary } from "@/lib/format";
import { getEmployers, type RoleGroup } from "@/lib/roles";

const tally = (values: string[]) => {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthName = (yyyyMm: string) => `${MONTHS[Number(yyyyMm.slice(5, 7)) - 1]} ${yyyyMm.slice(0, 4)}`;

export function employerStats(g: RoleGroup) {
  const roles = g.roles;
  const pay = roles.flatMap((o) => (o.salary !== null ? [o.salary] : []));
  const payMax = roles.flatMap((o) => (o.salary !== null ? [o.salaryMax ?? o.salary] : []));
  const closes = roles.flatMap((o) => (o.closes ? [o.closes] : [])).sort();
  const opens = roles.flatMap((o) => (o.opens ? [o.opens] : [])).sort();

  return {
    salary: {
      min: pay.length ? Math.min(...pay) : null,
      max: payMax.length ? Math.max(...payMax) : null,
      median: median(pay),
      published: pay.length,
    },
    levels: [...new Set(roles.map((o) => o.level))].sort(),
    qualifications: tally(roles.flatMap((o) => (o.qualification ? [o.qualification] : []))),
    providers: tally(roles.flatMap((o) => (o.trainingProvider ? [o.trainingProvider] : []))),
    // The most common entry requirements, as written in listings.
    eligibility: tally(roles.flatMap((o) => (o.eligibility ? [o.eligibility] : []))).slice(0, 3),
    starts: tally(roles.flatMap((o) => (o.starts ? [o.starts.slice(0, 7)] : []))).sort((a, b) => a[0].localeCompare(b[0])),
    durations: tally(roles.flatMap((o) => (o.duration ? [o.duration] : []))),
    workPatterns: tally(roles.flatMap((o) => (o.workPattern ? [o.workPattern] : []))),
    visa: roles.some((o) => o.visaSponsorship === true) ? true : roles.some((o) => o.visaSponsorship === false) ? false : null,
    deadlinesByMonth: tally(closes.map((d) => d.slice(0, 7))).sort((a, b) => a[0].localeCompare(b[0])),
    firstOpens: opens[0] ?? null,
    firstCloses: closes[0] ?? null,
    lastCloses: closes.at(-1) ?? null,
    rolling: roles.filter((o) => o.rolling).length,
    lastVerified: roles.flatMap((o) => (o.lastVerified ? [o.lastVerified] : [])).sort().at(-1) ?? null,
  };
}

export type EmployerStats = ReturnType<typeof employerStats>;

/** Employers sharing the most sectors, then the most listings. */
export function similarEmployers(g: RoleGroup, n = 6) {
  const mine = new Set(g.sectors.slice(0, 3));
  return getEmployers()
    .filter((x) => x.slug !== g.slug)
    .map((x) => ({ x, overlap: x.sectors.slice(0, 3).filter((s) => mine.has(s)).length }))
    .filter((r) => r.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || b.x.roles.length - a.x.roles.length)
    .slice(0, n)
    .map((r) => r.x);
}

/** Questions people search for, answered from the listings. Also emitted as FAQPage structured data. */
export function employerFaq(g: RoleGroup, s: EmployerStats) {
  const name = g.name;
  const faq: { q: string; a: string }[] = [];
  if (s.salary.min !== null) {
    faq.push({
      q: `How much do ${name} degree apprentices earn?`,
      a: `Listed starting salaries range from ${formatSalary(s.salary.min, s.salary.max)}${
        s.salary.published > 2 && s.salary.median ? `, with a median of ${formatSalary(s.salary.median)}` : ""
      }, across ${s.salary.published} listing${s.salary.published === 1 ? "" : "s"} that publish pay. Salaries usually rise as you progress through the apprenticeship.`,
    });
  }
  if (g.locations.length) {
    faq.push({
      q: `Where are ${name}'s degree apprenticeships based?`,
      a: `Listings are in ${g.locations.slice(0, 6).join(", ")}${g.locations.length > 6 ? ` and ${g.locations.length - 6} more locations` : ""}.`,
    });
  }
  if (s.providers.length) {
    faq.push({
      q: `Which universities does ${name} use for its degree apprenticeships?`,
      a: `Apprentices study with ${s.providers.slice(0, 5).map(([p]) => p).join(", ")}${s.providers.length > 5 ? ` and ${s.providers.length - 5} others` : ""}, depending on the programme.`,
    });
  }
  if (s.firstCloses && s.lastCloses) {
    faq.push({
      q: `When do ${name} degree apprenticeship applications close?`,
      a: `Listed closing dates run from ${monthName(s.firstCloses.slice(0, 7))} to ${monthName(s.lastCloses.slice(0, 7))}. Many employers close roles early once they have enough applicants, so apply as soon as you can.`,
    });
  }
  faq.push({
    q: `What qualifications do I need for a ${name} degree apprenticeship?`,
    a: s.eligibility.length
      ? `It varies by programme. A typical requirement is: “${s.eligibility[0][0]}”. Check each listing for its exact entry requirements.`
      : `Entry requirements aren't published in our listings yet. Most Level 6 degree apprenticeships ask for A levels or equivalent, plus GCSE Maths and English. Check each listing.`,
  });
  return faq;
}

/** Fail the build if a hiring guide doesn't match an employer with listings. */
export function checkProfiles() {
  const slugs = new Set(getEmployers().map((g) => g.slug));
  for (const p of getEmployerProfiles().values()) {
    if (!slugs.has(p.slug)) throw new Error(`${p.file}: no listings have a company matching "${p.slug}". The filename must be the employer's slug.`);
    const g = getEmployers().find((x) => x.slug === p.slug)!;
    if (g.name !== p.name) throw new Error(`${p.file}: name "${p.name}" should be "${g.name}", as in the listings.`);
  }
}
