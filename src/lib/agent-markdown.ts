// Plain Markdown versions of the content pages, for AI agents and LLM crawlers.
// Every page below is also served at its HTML URL + ".md" (e.g. /roles/abc.md),
// and to any request that sends `Accept: text/markdown` (see the rewrites in next.config.ts).
import "server-only";

import { githubNewIssueUrl, site } from "@/config/site";
import { formatDate, formatSalary } from "@/lib/format";
import { getRoles } from "@/lib/roles";
import { sourceOf } from "@/lib/source";
import type { Role } from "@/lib/types";

const abs = (path: string) => `${site.url}${path}`;
/** The Markdown twin of a page: "/" → "/index.md", "/roles/x" → "/roles/x.md". */
export const mdPath = (path: string) => (path === "/" ? "/index.md" : `${path}.md`);

const DISCLAIMER =
  "Listings are community-maintained. Always confirm dates, salary and eligibility on the employer's official page before applying.";

/** A Markdown response that points search engines at the HTML page, so the two never compete. */
export function markdownResponse(body: string, htmlPath: string) {
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${abs(htmlPath)}>; rel="canonical"`,
      "X-Robots-Tag": "noindex, follow",
      Vary: "Accept",
    },
  });
}

const WORK_PATTERN = { "on-site": "On-site", hybrid: "Hybrid", remote: "Remote" } as const;

/** One role, as a single Markdown document. `heading` sets the title level so roles can be concatenated. */
export function roleMarkdown(o: Role, heading = "#") {
  const facts: [string, string | null][] = [
    ["Employer", o.company],
    ["Level", `Level ${o.level} degree apprenticeship`],
    ["Sectors", o.sectors.join(", ") || null],
    ["Salary", formatSalary(o.salary, o.salaryMax) + (o.salaryNote ? ` (${o.salaryNote})` : "")],
    ["Locations", (o.locations.join(", ") || "Not published") + (o.workPattern ? ` (${WORK_PATTERN[o.workPattern]})` : "")],
    ["Applications open", formatDate(o.opens)],
    ["Applications close", o.closes ? formatDate(o.closes) + (o.rolling ? " (rolling, may close early)" : "") : o.rolling ? "Rolling" : "Not published"],
    ["Start date", formatDate(o.starts)],
    ["Duration", o.duration],
    ["Who can apply", o.eligibility],
    ["Qualification", o.qualification],
    ["Training provider", o.trainingProvider],
    ["Visa sponsorship", o.visaSponsorship === null ? null : o.visaSponsorship ? "Available" : "Not available"],
    ["Apply", o.applyUrl],
    [sourceOf(o.sourceUrl).label, o.sourceUrl],
    ["Last checked", o.lastVerified ? `${formatDate(o.lastVerified)}, against ${sourceOf(o.sourceUrl).checkedAgainst}` : "Not yet checked"],
    ["Page", abs(`/roles/${o.id}`)],
  ];
  return [
    `${heading} ${o.title} at ${o.company}`,
    "",
    ...facts.filter(([, v]) => v).map(([k, v]) => `- **${k}:** ${v}`),
    "",
    `${heading}# About the role`,
    "",
    // Demote the description's own headings so they sit under "About the role".
    o.description ? o.description.replace(/^(#{1,4}) /gm, `${heading}$1 `) : "No description yet.",
  ].join("\n");
}

export function rolePageMarkdown(o: Role) {
  const more = getRoles().filter((x) => x.company === o.company && x.id !== o.id);
  return [
    roleMarkdown(o),
    ...(more.length
      ? ["", `## More from ${o.company}`, "", ...more.map((x) => `- [${x.title}](${abs(mdPath(`/roles/${x.id}`))})`)]
      : []),
    "",
    "---",
    "",
    DISCLAIMER,
    "",
  ].join("\n");
}

/** One line per role, for indexes. */
function roleLine(o: Role) {
  const bits = [
    `Level ${o.level}`,
    o.salary !== null ? formatSalary(o.salary, o.salaryMax) : null,
    o.locations.length ? o.locations.slice(0, 3).join(", ") + (o.locations.length > 3 ? ` +${o.locations.length - 3} more` : "") : null,
    o.closes ? `closes ${o.closes}` : o.rolling ? "rolling" : null,
  ].filter(Boolean);
  return `- [${o.title} at ${o.company}](${abs(mdPath(`/roles/${o.id}`))}): ${bits.join(" · ")}`;
}

const today = () => new Date().toISOString().slice(0, 10);

export function rolesIndexMarkdown() {
  const roles = getRoles();
  const open = roles.filter((o) => !o.closes || o.closes >= today());
  const closed = roles.filter((o) => o.closes && o.closes < today());
  return [
    "# All UK degree apprenticeships",
    "",
    `> ${site.description}`,
    "",
    `${roles.length} Level 6 and 7 degree apprenticeship listings (${open.length} open when this page was built on ${today()}). Each link below is the Markdown version of the role's page. The same data is available as [JSON](${abs("/roles.json")}) and [CSV](${abs("/roles.csv")}).`,
    "",
    DISCLAIMER,
    "",
    "## Open",
    "",
    ...open.map(roleLine),
    ...(closed.length ? ["", "## Closed", "", ...closed.map(roleLine)] : []),
    "",
  ].join("\n");
}

/** The About page. Keep the wording in step with src/app/about/page.tsx. */
export function aboutMarkdown() {
  return [
    `# About ${site.name}`,
    "",
    `${site.name} is a free directory of UK degree apprenticeships at Level 6 and 7, with salaries, closing dates and entry requirements in one place. There are no ads, paywalls or sign-ups.`,
    "",
    "## Open source",
    "",
    `The code and every listing are public on [GitHub](${site.repoUrl}). Anyone can add a role, fix a mistake or suggest an improvement.`,
    "",
    "## For companies",
    "",
    "Promote your degree apprenticeships to students who are looking for one. Listing is free.",
    "",
    "- Each role gets its own page, with an Apply button that goes straight to your careers site.",
    "- Roles must be Level 6 or 7 apprenticeships in the UK, offered directly by the employer.",
    "- Send us the link to your official page. We check the details against it before publishing.",
    "",
    `[List an apprenticeship](${githubNewIssueUrl("add-role.yml")}) (a short form on GitHub; needs a free account).`,
    "",
  ].join("\n");
}

export function homeMarkdown() {
  const roles = getRoles();
  const open = roles.filter((o) => !o.closes || o.closes >= today());
  const closingSoon = [...open]
    .filter((o) => o.closes)
    .sort((a, b) => a.closes!.localeCompare(b.closes!))
    .slice(0, 10);
  return [
    `# ${site.name}: UK degree apprenticeships`,
    "",
    `> ${site.description}`,
    "",
    `${open.length} open Level 6 (bachelor's) and Level 7 (master's) degree apprenticeships. A degree apprenticeship is a paid job with a full university degree, with tuition paid by the employer and the government.`,
    "",
    "## Start here",
    "",
    `- [All roles](${abs("/roles.md")}): every listing, with salary, location and closing date`,
    `- [About](${abs("/about.md")}): what this site is, and how companies can list a role for free`,
    `- [Site map for AI assistants](${abs("/llms.txt")}) and [full text](${abs("/llms-full.txt")})`,
    "",
    "## Closing soon",
    "",
    ...closingSoon.map(roleLine),
    "",
    "## For AI agents",
    "",
    `- Add \`.md\` to any role URL for Markdown, or send \`Accept: text/markdown\`.`,
    `- [All listings as JSON](${abs("/roles.json")}) · [CSV](${abs("/roles.csv")}) · [RSS](${abs("/feed.xml")}) · [iCalendar](${abs("/calendar.ics")})`,
    `- MCP server: ${abs("/mcp")} (read-only, no sign-in).`,
    "",
    `${site.name} is free and open source: ${site.repoUrl}`,
    "",
  ].join("\n");
}
