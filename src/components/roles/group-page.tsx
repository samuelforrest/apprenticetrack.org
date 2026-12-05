import { ExternalLinkIcon, GraduationCapIcon } from "lucide-react";
import Link from "next/link";

import { AlertsMenu } from "@/components/roles/alerts-menu";
import { CompanyLogo } from "@/components/roles/company-logo";
import { RoleList } from "@/components/roles/role-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatSalary, plural } from "@/lib/format";
import { toSummary, type RoleGroup } from "@/lib/roles";
import { employerPath, universityPath } from "@/lib/slug";

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

/** A linked chip for each related employer or university, most roles first. */
function Related({ title, items }: { title: string; items: { name: string; href: string; count: number }[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title} className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="flex flex-wrap gap-2">
        {items.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            className="inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-sm transition-colors hover:border-foreground/15 hover:bg-muted/40 hover:text-primary"
          >
            {i.name}
            <span className="text-xs text-muted-foreground tabular-nums">{i.count}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const tally = (names: string[]) => {
  const counts = new Map<string, number>();
  for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};

/** The page for one employer or one university: who they are, then every role. */
export function GroupPage({ group: g, kind }: { group: RoleGroup; kind: "employer" | "university" }) {
  const salaries = g.roles.flatMap((o) => (o.salary !== null ? [o.salary, o.salaryMax ?? o.salary] : []));
  const levels = [...new Set(g.roles.map((o) => o.level))].sort();
  const related =
    kind === "employer"
      ? tally(g.roles.flatMap((o) => (o.trainingProvider ? [o.trainingProvider] : []))).map(([name, count]) => ({
          name,
          count,
          href: universityPath(name),
        }))
      : tally(g.roles.map((o) => o.company)).map(([name, count]) => ({ name, count, href: employerPath(name) }));

  return (
    <div className="space-y-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground [&_a]:-my-2 [&_a]:inline-block [&_a]:py-2">
        <Link href={kind === "employer" ? "/employers" : "/universities"} className="hover:text-foreground">
          {kind === "employer" ? "Employers" : "Universities"}
        </Link>
      </nav>

      <header className="flex flex-col gap-5 md:flex-row md:items-start">
        {kind === "employer" ? (
          <CompanyLogo src={g.logoUrl} name={g.name} size="lg" />
        ) : (
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border bg-muted/50 text-muted-foreground">
            <GraduationCapIcon className="size-7" aria-hidden />
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
            {kind === "employer" ? `${g.name} degree apprenticeships` : `Degree apprenticeships with ${g.name}`}
          </h1>
          <p className="text-muted-foreground">
            {kind === "employer"
              ? `${plural(g.roles.length, "listing")} from ${g.name}, studying with ${plural(related.length, "training provider")}.`
              : `${plural(g.roles.length, "listing")} where you'd study with ${g.name}, across ${plural(related.length, "employer")}.`}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {levels.map((l) => (
              <Badge key={l} variant="secondary">Level {l}</Badge>
            ))}
            {g.sectors.slice(0, 4).map((s) => (
              <Badge key={s} variant="outline">{s}</Badge>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <AlertsMenu filters={{ q: g.name, level: "all", sector: "all", location: "all" }} />
          {g.website && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href={g.website} target="_blank" rel="noopener noreferrer" />}
            >
              Website
              <ExternalLinkIcon data-icon="inline-end" />
            </Button>
          )}
        </div>
      </header>

      <dl className="grid gap-5 rounded-2xl border p-5 sm:grid-cols-3">
        <Fact label="Listings">{g.roles.length}</Fact>
        <Fact label="Salary">
          {salaries.length ? formatSalary(Math.min(...salaries), Math.max(...salaries)) : "Not published"}
        </Fact>
        <Fact label="Locations">
          {g.locations.length
            ? `${g.locations.slice(0, 4).join(", ")}${g.locations.length > 4 ? ` +${g.locations.length - 4} more` : ""}`
            : "Not published"}
        </Fact>
      </dl>

      <section aria-labelledby="roles" className="space-y-4">
        <h2 id="roles" className="text-lg font-semibold">Roles</h2>
        <RoleList roles={g.roles.map(toSummary)} />
      </section>

      <Related
        title={kind === "employer" ? "Where you'd study" : "Employers training with them"}
        items={related}
      />

      <p className="text-sm text-muted-foreground">
        Missing a role?{" "}
        <Link href="/about#contribute" className="text-primary hover:underline">
          Add it
        </Link>
        . Listings come from official sources; always check details on the employer&apos;s page before applying.
      </p>
    </div>
  );
}
