// schema.org JobPosting data for a role page, which can put the role in Google's job search.
// Google penalises stale or vague postings, so it's only emitted for roles we can stand behind.
import { micromark } from "micromark";

import type { Role } from "@/lib/types";

/** Roles with no closing date drop out once nobody has checked them for this long. */
export const UNDATED_MAX_AGE_DAYS = 30;

const daysSince = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

/** The JSON, safe to put in a script tag, or null if the role shouldn't be offered to job search. */
export function jobPostingJsonLd(o: Role, today: string): string | null {
  // The day the employer posted it, or failing that the day we did. Never the day we last checked it.
  const datePosted = o.opens ?? o.added;
  if (!o.description || !datePosted || datePosted > today || o.locations.length === 0) return null;
  if (o.closes ? o.closes < today : !o.lastVerified || daysSince(o.lastVerified, today) > UNDATED_MAX_AGE_DAYS) return null;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: o.title,
    // Google expects HTML. micromark escapes any raw HTML in the Markdown.
    description: micromark(o.description),
    datePosted,
    ...(o.closes && { validThrough: `${o.closes}T23:59:59Z` }),
    employmentType: "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: o.company, ...(o.companyWebsite && { sameAs: o.companyWebsite }) },
    jobLocation: o.locations.map((l) => ({
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: l, addressCountry: "GB" },
    })),
    ...(o.salary !== null && {
      baseSalary: {
        "@type": "MonetaryAmount",
        currency: "GBP",
        value: { "@type": "QuantitativeValue", minValue: o.salary, maxValue: o.salaryMax ?? o.salary, unitText: "YEAR" },
      },
    }),
    directApply: false,
    // Escape "<" so a description can never close the script tag.
  }).replace(/</g, "\\u003c");
}
