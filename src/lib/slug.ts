// URL slugs for employer and university pages. Safe in client components.

/** "University of the West of England, Bristol" → "university-of-the-west-of-england-bristol" */
export const slugify = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const employerPath = (company: string) => `/employers/${slugify(company)}`;
export const universityPath = (provider: string) => `/universities/${slugify(provider)}`;
