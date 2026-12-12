import { coursesIndexMarkdown, markdownResponse } from "@/lib/agent-markdown";

// Served at /courses.md.
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(coursesIndexMarkdown(), "/courses");
}
