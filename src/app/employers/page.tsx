import type { Metadata } from "next";

import { GroupIndex } from "@/components/roles/group-index";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { getEmployerProfiles } from "@/lib/employer-profiles";
import { getEmployers } from "@/lib/roles";
import { employerPath } from "@/lib/slug";

export const metadata: Metadata = {
  title: "Degree apprenticeship employers",
  description: "Every employer offering Level 6 and 7 degree apprenticeships, with their roles, salaries and locations.",
  alternates: { canonical: "/employers" },
};

export default function EmployersPage() {
  const profiles = getEmployerProfiles();
  const items = getEmployers().map((g) => ({
    href: employerPath(g.name),
    name: g.name,
    count: g.roles.length,
    logoUrl: g.logoUrl,
    detail: [profiles.has(g.slug) ? "Hiring guide" : null, ...g.sectors.slice(0, 2)].filter(Boolean).join(" · "),
  }));
  return (
    <PageShell>
      <PageHeader
        title="Employers"
        description="Every employer with a degree apprenticeship listed, biggest first. Each page has their roles, pay, deadlines, universities and entry requirements, and some have a hiring guide to their application process."
      />
      <GroupIndex items={items} kind="employer" />
    </PageShell>
  );
}
