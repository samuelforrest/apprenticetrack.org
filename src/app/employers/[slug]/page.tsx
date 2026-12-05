import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GroupPage } from "@/components/roles/group-page";
import { site } from "@/config/site";
import { plural } from "@/lib/format";
import { getEmployer, getEmployers } from "@/lib/roles";

export const dynamicParams = false;

export function generateStaticParams() {
  return getEmployers().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/employers/[slug]">): Promise<Metadata> {
  const g = getEmployer((await params).slug);
  if (!g) return {};
  return {
    title: `${g.name} degree apprenticeships`,
    description: `${plural(g.roles.length, "degree apprenticeship")} at ${g.name}${g.locations.length ? ` in ${g.locations.slice(0, 3).join(", ")}` : ""}, with salaries and closing dates. Free on ${site.name}.`,
    alternates: { canonical: `/employers/${g.slug}` },
  };
}

export default async function EmployerPage({ params }: PageProps<"/employers/[slug]">) {
  const g = getEmployer((await params).slug);
  if (!g) notFound();
  return <GroupPage group={g} kind="employer" />;
}
