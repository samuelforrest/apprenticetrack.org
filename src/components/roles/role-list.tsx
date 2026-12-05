"use client";

import { RoleCard } from "@/components/roles/role-card";
import { useToday } from "@/lib/dates";
import { plural } from "@/lib/format";
import type { RoleSummary } from "@/lib/types";

const byDeadline = (a: RoleSummary, b: RoleSummary) =>
  (a.closes ?? "9999-12-31").localeCompare(b.closes ?? "9999-12-31") || a.title.localeCompare(b.title);

function Grid({ roles }: { roles: RoleSummary[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {roles.map((o) => (
        <RoleCard key={o.id} role={o} />
      ))}
    </div>
  );
}

/**
 * Roles split into open (soonest deadline first) and closed. Every role is in the
 * pre-rendered HTML; the split happens once today's date is known in the browser.
 */
export function RoleList({ roles, emptyText = "No roles listed yet." }: { roles: RoleSummary[]; emptyText?: string }) {
  const today = useToday();
  const sorted = [...roles].sort(byDeadline);
  if (sorted.length === 0) return <p className="text-sm text-muted-foreground">{emptyText}</p>;
  if (!today) return <Grid roles={sorted} />;

  const open = sorted.filter((o) => !o.closes || o.closes >= today);
  const closed = sorted.filter((o) => o.closes && o.closes < today).reverse();

  return (
    <div className="space-y-8">
      {open.length > 0 ? (
        <Grid roles={open} />
      ) : (
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Nothing open right now. Get alerts to hear when new roles are added.
        </div>
      )}
      {closed.length > 0 && (
        <section aria-labelledby="closed-roles" className="space-y-4">
          <h3 id="closed-roles" className="text-sm font-medium text-muted-foreground">
            Closed this cycle · {plural(closed.length, "role")}
          </h3>
          <div className="opacity-70 transition-opacity hover:opacity-100">
            <Grid roles={closed} />
          </div>
        </section>
      )}
    </div>
  );
}
