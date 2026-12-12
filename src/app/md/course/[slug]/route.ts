import { guidePageMarkdown, markdownResponse } from "@/lib/agent-markdown";
import { getGuide, getGuides } from "@/lib/guides";

// Served at /course/<slug>.md. Pre-rendered for every lesson; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getGuides().map((g) => ({ slug: g.slug }));
}

export async function GET(_request: Request, { params }: RouteContext<"/md/course/[slug]">) {
  const guide = getGuide((await params).slug);
  if (!guide) return new Response("Not found", { status: 404 });
  return markdownResponse(guidePageMarkdown(guide), `/course/${guide.slug}`);
}
