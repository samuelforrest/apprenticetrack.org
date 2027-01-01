import { site } from "@/config/site";
import { plural } from "@/lib/format";
import { getLandingPages, type LandingPage } from "@/lib/landing";
import { getOpenRoles, getRoles } from "@/lib/roles";

// A plain-text map of the site for AI assistants that browse the web (see https://llmstxt.org).
export const dynamic = "force-static";

export function GET() {
  const url = (path: string) => `${site.url}${path}`;
  // Same rule as the sitemap: leave out pages with nothing open.
  const landing = (kind: LandingPage["kind"]) =>
    getLandingPages()
      .filter((p) => p.kind === kind && p.roles.length > 0)
      .map((p) => `- [${p.title}](${url(`/degree-apprenticeships/${p.slug}`)}): ${plural(p.roles.length, "open role")}`)
      .join("\n");
  const body = `# ${site.name}

> ${site.description}

${getRoles().length} Level 6 and 7 degree apprenticeship listings (${getOpenRoles().length} open when this file was built on ${new Date().toISOString().slice(0, 10)}), updated by the community. Always confirm details on the employer's official page before applying.

## Markdown for agents

Every role and course has a Markdown version: add \`.md\` to its URL (e.g. ${url("/courses/digital-and-technology-solutions-professional.md")}), or send \`Accept: text/markdown\`.

- [Home](${url("/index.md")})
- [Every role, one line each](${url("/roles.md")}): links to each role's Markdown page
- [Course Researcher](${url("/courses.md")}): every Level 6 and 7 apprenticeship course (standard), with its duties, knowledge, skills and behaviours, specialisms, job titles and open roles. Each course is at /courses/<slug>.md
- [Full text](${url("/llms-full.txt")}): every listing in one file

## Data

- [All listings as JSON](${url("/roles.json")}): every field, including descriptions
- [All listings as CSV](${url("/roles.csv")}): spreadsheet-friendly, without descriptions
- [RSS feed of new roles](${url("/feed.xml")}): accepts the same filters as the directory, e.g. ${url("/feed.xml?sector=Technology&location=London")}
- [Calendar feed of deadlines](${url("/calendar.ics")}): subscribable iCalendar with the same filters (q, level, sector, location, within)
- MCP server: ${url("/mcp")} (Streamable HTTP, read-only, no sign-in). Tools: search_roles, get_role, list_filters, search_courses, get_course. Setup: ${url("/ai")}

## Pages

- [Search roles](${url("/")}) (interactive; use ${url("/roles.md")} for the full list without JavaScript)
- [Course Researcher](${url("/courses")}): what you'd learn on every degree apprenticeship course, and who's hiring for it
- [Use with AI](${url("/ai")}): connect Claude, ChatGPT and other assistants to these listings

## Roles by sector

${landing("sector")}

## Roles by location

${landing("town")}

## Optional

- [Privacy and cookies](${url("/privacy")})
- [Source code and how to contribute](${site.repoUrl})
- [Sitemap](${url("/sitemap.xml")})
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
