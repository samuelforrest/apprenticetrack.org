import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GroupPage } from "@/components/roles/group-page";
import { site } from "@/config/site";
import { plural } from "@/lib/format";
import { getUniversities, getUniversity } from "@/lib/roles";

export const dynamicParams = false;

export function generateStaticParams() {
  return getUniversities().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/universities/[slug]">): Promise<Metadata> {
  const g = getUniversity((await params).slug);
  if (!g) return {};
  const employers = new Set(g.roles.map((o) => o.company)).size;
  return {
    title: `${g.name} degree apprenticeships`,
    description: `${plural(g.roles.length, "degree apprenticeship")} studying with ${g.name}, across ${plural(employers, "employer")}, with salaries and closing dates. Free on ${site.name}.`,
    alternates: { canonical: `/universities/${g.slug}` },
  };
}

export default async function UniversityPage({ params }: PageProps<"/universities/[slug]">) {
  const g = getUniversity((await params).slug);
  if (!g) notFound();
  return <GroupPage group={g} kind="university" />;
}
