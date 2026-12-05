import type { Metadata } from "next";

import { GroupIndex } from "@/components/roles/group-index";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { getUniversities } from "@/lib/roles";
import { universityPath } from "@/lib/slug";

export const metadata: Metadata = {
  title: "Degree apprenticeships by university",
  description:
    "Find degree apprenticeships by the university or training provider you'd study with, from Exeter and Warwick to Coventry and LSBU.",
  alternates: { canonical: "/universities" },
};

export default function UniversitiesPage() {
  const items = getUniversities().map((g) => ({
    href: universityPath(g.name),
    name: g.name,
    count: g.roles.length,
    logoUrl: null,
    detail: g.sectors.slice(0, 2).join(", "),
  }));
  return (
    <PageShell>
      <PageHeader
        title="Universities and providers"
        description="Every degree apprenticeship includes a degree from a university or training provider. Browse by where you'd study."
      />
      <GroupIndex items={items} kind="university" />
    </PageShell>
  );
}
