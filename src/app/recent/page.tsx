import { RssIcon } from "lucide-react";
import type { Metadata } from "next";

import { AlertsMenu } from "@/components/roles/alerts-menu";
import { RoleCard } from "@/components/roles/role-card";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { formatDate, plural } from "@/lib/format";
import { getRecentRoles, toSummary } from "@/lib/roles";
import type { Role } from "@/lib/types";

export const metadata: Metadata = {
  title: "Recently added degree apprenticeships",
  description: "The newest degree apprenticeship listings, by the date they were added. Subscribe by RSS or calendar.",
  alternates: { canonical: "/recent", types: { "application/rss+xml": "/feed.xml", "text/markdown": "/recent.md" } },
};

const LIMIT = 60;

export default function RecentPage() {
  // Roles already closed when the site was built are left out: this page is about what's new.
  const buildDay = new Date().toISOString().slice(0, 10);
  const recent = getRecentRoles()
    .filter((o) => !o.closes || o.closes >= buildDay)
    .slice(0, LIMIT);

  const byDay = new Map<string, Role[]>();
  for (const o of recent) {
    const key = o.added ?? "";
    byDay.set(key, [...(byDay.get(key) ?? []), o]);
  }

  return (
    <PageShell>
      <PageHeader
        title="Recently added"
        description="The newest listings first. Follow along by RSS, or get a calendar that fills itself in as roles are added."
        actions={
          <>
            <AlertsMenu filters={{ q: "", level: "all", sector: "all", location: "all" }} />
            <Button variant="outline" size="sm" nativeButton={false} render={<a href="/feed.xml" />}>
              <RssIcon data-icon="inline-start" />
              RSS
            </Button>
          </>
        }
      />

      {[...byDay.entries()].map(([day, roles]) => (
        <section key={day} aria-labelledby={`added-${day}`} className="space-y-4">
          <h2 id={`added-${day}`} className="flex items-baseline gap-2 text-lg font-semibold tracking-tight">
            {day ? `Added ${formatDate(day)}` : "Added earlier"}
            <span className="text-sm font-normal text-muted-foreground">{plural(roles.length, "role")}</span>
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {roles.map((o) => (
              <RoleCard key={o.id} role={toSummary(o)} />
            ))}
          </div>
        </section>
      ))}
    </PageShell>
  );
}
