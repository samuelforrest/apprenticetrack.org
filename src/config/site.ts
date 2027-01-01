// The one place the brand lives. Rename the project here (and in package.json).
export const site = {
  name: "ApprenticeTrack",
  description:
    "A free, open-source directory of UK degree apprenticeships, with salaries, closing dates and entry requirements. No paywalls, no ads, no sign-up.",
  // Must be the domain that serves pages, not one that redirects: canonical tags and the sitemap
  // use it. apprenticetrack.org redirects to www (Vercel → Domains). NEXT_PUBLIC_SITE_URL overrides.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.apprenticetrack.org",
  // Identifies items in RSS and calendar feeds. Never change it: subscribers would get every role again.
  feedId: "apprenticetrack.org",
  repoUrl:
    process.env.NEXT_PUBLIC_REPO_URL ??
    "https://github.com/samuelforrest/apprenticetrack.org",
} as const;

export const githubEditUrl = (path: string) =>
  `${site.repoUrl}/edit/main/${path}`;

export const githubNewIssueUrl = (template: string, title?: string) =>
  `${site.repoUrl}/issues/new?template=${template}${title ? `&title=${encodeURIComponent(title)}` : ""}`;
