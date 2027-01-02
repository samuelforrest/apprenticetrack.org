import { site } from "@/config/site";
import { aboutMarkdown, roleMarkdown } from "@/lib/agent-markdown";
import { getRoles } from "@/lib/roles";

// Every listing's text in one file, for AI assistants that want everything at once (see https://llmstxt.org).
// /llms.txt is the short map.
export const dynamic = "force-static";

export function GET() {
  const roles = getRoles();
  const body = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `Generated ${new Date().toISOString().slice(0, 10)}. Contains all ${roles.length} listings. The short map is at ${site.url}/llms.txt. Listings are community-maintained: always confirm details on the employer's official page before applying.`,
    "",
    aboutMarkdown(),
    "# Degree apprenticeship listings",
    "",
    ...roles.flatMap((o) => [roleMarkdown(o, "##"), ""]),
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
