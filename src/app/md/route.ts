import { homeMarkdown, markdownResponse } from "@/lib/agent-markdown";

// Served at /index.md and to "/" requests that ask for text/markdown (rewrites in next.config.ts).
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(homeMarkdown(), "/");
}
