import type { NextRequest } from "next/server";

import { site } from "@/config/site";
import { describeFilters } from "@/lib/filter";
import { FEED_CACHE, feedRoles } from "@/lib/feeds";
import { rolesCalendar } from "@/lib/ics";

// A subscribable calendar of opening dates and deadlines for any directory search, e.g.
// webcal://…/calendar.ics?level=6&sector=Engineering. Calendar apps re-fetch it, so roles
// added later appear on their own. Built per request; nothing about subscribers is stored.
export function GET(request: NextRequest) {
  const { filters, roles } = feedRoles(request.nextUrl.searchParams);
  return new Response(rolesCalendar(roles, `${describeFilters(filters)} (${site.name})`), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="deadlines.ics"',
      "Cache-Control": FEED_CACHE,
    },
  });
}
