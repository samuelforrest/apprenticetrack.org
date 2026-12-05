import { site } from "@/config/site";
import { getGuides } from "@/lib/guides";
import { getRoles } from "@/lib/roles";
import { PLAYABLE } from "@/lib/games";
import { TESTS, testPath } from "@/lib/tests";

// A plain-text map of the site for AI assistants that browse the web (see https://llmstxt.org).
export const dynamic = "force-static";

export function GET() {
  const url = (path: string) => `${site.url}${path}`;
  const body = `# ${site.name}

> ${site.description}

${getRoles().length} Level 6 and 7 degree apprenticeship listings, updated by the community. Always confirm details on the employer's official page before applying.

## Data

- [All listings as JSON](${url("/roles.json")}): every field, including descriptions
- [All listings as CSV](${url("/roles.csv")}): spreadsheet-friendly, without descriptions
- [RSS feed of new roles](${url("/feed.xml")}): accepts the same filters as the directory, e.g. ${url("/feed.xml?sector=Technology&location=London")}
- [Calendar feed of deadlines](${url("/calendar.ics")}): subscribable iCalendar with the same filters (level, sector, location, q)
- MCP server: ${url("/mcp")} (Streamable HTTP, read-only, no sign-in). Tools: search_roles, get_role, list_filters, list_guides, get_guide. Setup: ${url("/ai")}

## Pages

- [Search roles](${url("/roles")})
- [Recently added](${url("/recent")})
- [Employers](${url("/employers")}): every employer, each with a page of their roles
- [Universities and training providers](${url("/universities")}): roles by where you'd study
- [Saved roles](${url("/saved")}): a shortlist kept in the browser, shareable as a link
- [Situational judgement tests](${url("/situational-judgement")})
- [Numerical reasoning tests](${url("/numerical-reasoning")})
- [Verbal reasoning tests](${url("/verbal-reasoning")})
- [Logical reasoning tests](${url("/logical-reasoning")})
- [Game-based assessment practice](${url("/arctic-shores")})
- [CV builder and CV check](${url("/cv")})
- [Cover letter builder](${url("/cover-letter")})
- [Video interview practice](${url("/interview")})
- [Personality questionnaire practice](${url("/personality")})
- [Career coach prompts for AI assistants](${url("/coach")})
- [Course: lessons on every stage of applying](${url("/course")})
- [Salaries and trends](${url("/insights")}): salary, sector, location and closing-date statistics from every listing, with cited national figures
- [About](${url("/about")})

## Course lessons

${getGuides()
  .map((g) => `- [${g.title}](${url(`/course/${g.slug}`)}): ${g.description}`)
  .join("\n")}

## Practice tests

${TESTS.map((t) => `- [${t.title}](${url(testPath(t))}): ${t.description}`).join("\n")}

## Game-based assessment practice

${PLAYABLE.map((g) => `- [${g.title}](${url(`/arctic-shores/${g.slug}`)}): ${g.description}`).join("\n")}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
