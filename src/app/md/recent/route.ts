import { markdownResponse, recentMarkdown } from "@/lib/agent-markdown";

// Served at /recent.md.
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(recentMarkdown(), "/recent");
}
