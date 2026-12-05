import type { NextRequest } from "next/server";

import { FEED_CACHE, feedRoles, rssFeed } from "@/lib/feeds";

// RSS for any directory search, e.g. /feed.xml?sector=Technology&location=London.
// Built per request from the query string: nothing about subscribers is stored.
export function GET(request: NextRequest) {
  const { filters, roles } = feedRoles(request.nextUrl.searchParams);
  return new Response(rssFeed(filters, roles), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": FEED_CACHE },
  });
}
