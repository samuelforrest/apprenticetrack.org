import { markdownResponse, rolePageMarkdown } from "@/lib/agent-markdown";
import { getRole, getRoles } from "@/lib/roles";

// Served at /roles/<id>.md. Pre-rendered for every listing; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getRoles().map((o) => ({ id: o.id }));
}

export async function GET(_request: Request, { params }: RouteContext<"/md/roles/[id]">) {
  const role = getRole((await params).id);
  if (!role) return new Response("Not found", { status: 404 });
  return markdownResponse(rolePageMarkdown(role), `/roles/${role.id}`);
}
