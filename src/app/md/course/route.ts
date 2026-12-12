import { courseMarkdown, markdownResponse } from "@/lib/agent-markdown";

// Served at /course.md.
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(courseMarkdown(), "/course");
}
