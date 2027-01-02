import { aboutMarkdown, markdownResponse } from "@/lib/agent-markdown";

// Served at /about.md and to "/about" requests that ask for text/markdown (rewrites in next.config.ts).
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(aboutMarkdown(), "/about");
}
