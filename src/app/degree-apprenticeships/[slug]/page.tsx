import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BrowseLinks } from "@/components/roles/browse-links";
import { RoleList } from "@/components/roles/role-list";
import Link from "@/components/site/link";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { formatDate, formatSalary, plural } from "@/lib/format";
import { getLandingPage, getLandingPages, type LandingPage } from "@/lib/landing";
import { toSummary } from "@/lib/roles";

export const dynamicParams = false;

export function generateStaticParams() {
  return getLandingPages().map((p) => ({ slug: p.slug }));
}

/** "36 open roles from 12 employers, typically paying £24,000. Next deadline: 4 Jan 2027." */
function summarise({ roles }: LandingPage) {
  if (roles.length === 0) return "Nothing is open right now. New roles are added every week in the autumn and winter.";
  const employers = new Set(roles.map((o) => o.company)).size;
  const pay = roles.flatMap((o) => (o.salary === null ? [] : [o.salary])).sort((a, b) => a - b);
  const next = roles.flatMap((o) => (o.closes ? [o.closes] : [])).sort()[0];
  return [
    `${plural(roles.length, "open role")} from ${plural(employers, "employer")}`,
    // A median of one or two salaries isn't "typical".
    pay.length >= 3 ? `, typically paying ${formatSalary(pay[Math.floor(pay.length / 2)])}` : "",
    ".",
    next ? ` Next deadline: ${formatDate(next)}.` : "",
  ].join("");
}

export async function generateMetadata({ params }: PageProps<"/degree-apprenticeships/[slug]">): Promise<Metadata> {
  const page = getLandingPage((await params).slug);
  if (!page) return {};
  return {
    title: page.title,
    description: `${page.title}: ${summarise(page)} Level 6 and 7, with entry requirements and closing dates.`,
    alternates: { canonical: `/degree-apprenticeships/${page.slug}` },
    // An empty page is no use in search results.
    ...(page.roles.length === 0 && { robots: { index: false } }),
  };
}

export default async function DegreeApprenticeshipsPage({ params }: PageProps<"/degree-apprenticeships/[slug]">) {
  const page = getLandingPage((await params).slug);
  if (!page) notFound();
  return (
    <PageShell>
      <PageHeader
        title={page.title}
        description={summarise(page)}
        actions={
          <Button variant="outline" size="sm" nativeButton={false} render={<Link href={`/roles?${page.query}`} />}>
            {page.kind === "town" ? "Search nearby and filter" : "Filter these roles"}
          </Button>
        }
      />
      <section aria-labelledby="open-roles">
        <h2 id="open-roles" className="sr-only">Open roles</h2>
        <RoleList roles={page.roles.map(toSummary)} emptyText="Nothing open right now." />
      </section>
      <BrowseLinks exclude={page.slug} />
    </PageShell>
  );
}
