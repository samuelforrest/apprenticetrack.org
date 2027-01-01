"use client";

import { RoleCard } from "@/components/roles/role-card";
import { useToday } from "@/lib/dates";
import type { RoleSummary } from "@/lib/types";

/** The next few deadlines. Pre-rendered as of the build day, then corrected to today's date in the browser. */
export function ClosingSoon({
  roles,
  buildDay,
  limit = 3,
}: {
  roles: RoleSummary[];
  buildDay: string;
  limit?: number;
}) {
  const today = useToday() ?? buildDay;

  const upcoming = roles
    .filter(
      (o) => o.closes && o.closes >= today && (!o.opens || o.opens <= today),
    )
    .sort((a, b) => a.closes!.localeCompare(b.closes!))
    .slice(0, limit);

  if (upcoming.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No published deadlines coming up. Browse everything instead.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {upcoming.map((o) => (
        <RoleCard key={o.id} role={o} />
      ))}
    </div>
  );
}
