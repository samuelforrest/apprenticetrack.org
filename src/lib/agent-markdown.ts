// Plain Markdown versions of the content pages, for AI agents and LLM crawlers.
// Every page below is also served at its HTML URL + ".md" (e.g. /roles/abc.md, /course/cover-letters.md),
// and to any request that sends `Accept: text/markdown` (see the rewrites in next.config.ts).
import "server-only";

import { site } from "@/config/site";
import { COURSE_SLUGS, MODULES } from "@/lib/course";
import { formatDate, formatSalary } from "@/lib/format";
import { getGuide, getGuides, type Guide } from "@/lib/guides";
import { getRecentRoles, getRoles } from "@/lib/roles";
import { ALL_TOOLS } from "@/lib/tools";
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
    ["Official source", o.sourceUrl],
    ["Last verified", o.lastVerified ? formatDate(o.lastVerified) : "Not yet verified"],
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

export function recentMarkdown() {
  const recent = getRecentRoles()
    .filter((o) => !o.closes || o.closes >= today())
    .slice(0, 60);
  return [
    "# Recently added degree apprenticeships",
    "",
    `The newest open listings, by the date they were added. Subscribe with the [RSS feed](${abs("/feed.xml")}).`,
    "",
    ...recent.map((o) => roleLine(o).replace(/^- /, `- ${o.added ?? "Undated"}: `)),
    "",
  ].join("\n");
}

export function guideMarkdown(g: Guide, heading = "#") {
  const lessonModule = MODULES.find((m) => m.lessons.some((l) => l.slug === g.slug));
  return [
    `${heading} ${g.title}`,
    "",
    `> ${g.description}`,
    "",
    [
      lessonModule ? `Course module: ${lessonModule.title}` : null,
      `Published ${formatDate(g.published)}`,
      g.updated ? `updated ${formatDate(g.updated)}` : null,
      `${g.readingMinutes} min read`,
      `Page: ${abs(`/course/${g.slug}`)}`,
    ]
      .filter(Boolean)
      .join(" · "),
    "",
    heading === "#" ? g.body : g.body.replace(/^(#{1,4}) /gm, `${heading.slice(1)}$1 `),
  ].join("\n");
}

export function guidePageMarkdown(g: Guide) {
  const lessonModule = MODULES.find((m) => m.lessons.some((l) => l.slug === g.slug));
  const practice = lessonModule?.practice ?? [];
  return [
    guideMarkdown(g),
    ...(practice.length ? ["", "## Practise", "", ...practice.map((p) => `- [${p.label}](${abs(p.href)})`)] : []),
    "",
  ].join("\n");
}

export function courseMarkdown() {
  const extra = getGuides().filter((g) => !COURSE_SLUGS.includes(g.slug));
  const lessonLine = (g: Guide) => `- [${g.title}](${abs(mdPath(`/course/${g.slug}`))}): ${g.description}`;
  return [
    "# Free degree apprenticeship course",
    "",
    "> Short lessons on every stage of applying for a degree apprenticeship: choosing a route, CVs and cover letters, online tests, interviews and assessment centres.",
    "",
    ...MODULES.flatMap((m) => [
      `## ${m.title}`,
      "",
      m.summary,
      "",
      ...m.lessons.flatMap((l) => {
        const g = getGuide(l.slug);
        return g ? [lessonLine(g)] : [];
      }),
      ...(m.practice.length ? ["", `Practise: ${m.practice.map((p) => `[${p.label}](${abs(p.href)})`).join(" · ")}`] : []),
      "",
    ]),
    ...(extra.length ? ["## More lessons", "", ...extra.map(lessonLine), ""] : []),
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
    `# ${site.name}: every UK degree apprenticeship`,
    "",
    `> ${site.description}`,
    "",
    `${open.length} open Level 6 (bachelor's) and Level 7 (master's) degree apprenticeships. A degree apprenticeship is a paid job with a full university degree, with tuition paid by the employer and the government.`,
    "",
    "## Start here",
    "",
    `- [All roles](${abs("/roles.md")}): every listing, with salary, location and closing date`,
    `- [Recently added](${abs("/recent.md")})`,
    `- [The free course](${abs("/course.md")}): how to apply, from CV to assessment centre`,
    `- [Site map for AI assistants](${abs("/llms.txt")}) and [full text](${abs("/llms-full.txt")})`,
    "",
    "## Closing soon",
    "",
    ...closingSoon.map(roleLine),
    "",
    "## Free tools",
    "",
    ...ALL_TOOLS.map((t) => `- [${t.title}](${abs(t.href)}): ${t.description}`),
    "",
    "## For AI agents",
    "",
    `- Add \`.md\` to any role or lesson URL for Markdown, or send \`Accept: text/markdown\`.`,
    `- [All listings as JSON](${abs("/roles.json")}) · [CSV](${abs("/roles.csv")}) · [RSS](${abs("/feed.xml")}) · [iCalendar](${abs("/calendar.ics")})`,
    `- MCP server: ${abs("/mcp")} (read-only, no sign-in). Setup: ${abs("/ai")}`,
    "",
    `${site.name} is free and open source: ${site.repoUrl}`,
    "",
  ].join("\n");
}
