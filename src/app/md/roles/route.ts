import { markdownResponse, rolesIndexMarkdown } from "@/lib/agent-markdown";

// Served at /roles.md. Unlike the HTML directory, the full list is in the response without JavaScript.
export const dynamic = "force-static";

export function GET() {
  return markdownResponse(rolesIndexMarkdown(), "/roles");
}
