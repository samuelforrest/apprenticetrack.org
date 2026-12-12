import { markdownResponse, standardMarkdown } from "@/lib/agent-markdown";
import { getStandard, getStandards } from "@/lib/standards";

// Served at /courses/<slug>.md. Pre-rendered for every course; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getStandards().map((s) => ({ slug: s.slug }));
}

export async function GET(_request: Request, { params }: RouteContext<"/md/courses/[slug]">) {
  const s = getStandard((await params).slug);
  if (!s) return new Response("Not found", { status: 404 });
  return markdownResponse(standardMarkdown(s), `/courses/${s.slug}`);
}
