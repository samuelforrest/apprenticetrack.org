import { site } from "@/config/site";
import { courseMarkdown, guideMarkdown, roleMarkdown } from "@/lib/agent-markdown";
import { COURSE_SLUGS } from "@/lib/course";
import { getGuide, getGuides } from "@/lib/guides";
import { getRoles } from "@/lib/roles";

// The whole site's text in one file, for AI assistants that want everything at once (see https://llmstxt.org).
// /llms.txt is the short map; this is the full course and every listing.
export const dynamic = "force-static";

export function GET() {
  const lessons = [
    ...COURSE_SLUGS.flatMap((s) => getGuide(s) ?? []),
    ...getGuides().filter((g) => !COURSE_SLUGS.includes(g.slug)),
  ];
  const roles = getRoles();
  const body = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `Generated ${new Date().toISOString().slice(0, 10)}. Contains the full course (${lessons.length} lessons) and all ${roles.length} listings. The short map is at ${site.url}/llms.txt. Listings are community-maintained: always confirm details on the employer's official page before applying.`,
    "",
    // The course outline (H1 + module H2s), then each lesson in full as an H2.
    courseMarkdown(),
    ...lessons.flatMap((g) => [guideMarkdown(g, "##"), ""]),
    "# Degree apprenticeship listings",
    "",
    ...roles.flatMap((o) => [roleMarkdown(o, "##"), ""]),
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
