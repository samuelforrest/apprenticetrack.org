import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EmployerPage as EmployerDetail } from "@/components/employers/employer-page";
import { site } from "@/config/site";
import { getEmployerProfile } from "@/lib/employer-profiles";
import { checkProfiles, employerStats } from "@/lib/employer-stats";
import { formatSalary, plural } from "@/lib/format";
import { getEmployer, getEmployers } from "@/lib/roles";

export const dynamicParams = false;

export function generateStaticParams() {
  // A hiring guide that matches no employer fails the build, rather than silently never showing.
  checkProfiles();
  return getEmployers().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/employers/[slug]">): Promise<Metadata> {
  const g = getEmployer((await params).slug);
  if (!g) return {};
  const s = employerStats(g);
  const profile = getEmployerProfile(g.slug);
  return {
    title: `${g.name} degree apprenticeships: salaries, deadlines and how to apply`,
    description: `${plural(g.roles.length, "degree apprenticeship")} at ${g.name}${g.locations.length ? ` in ${g.locations.slice(0, 3).join(", ")}` : ""}${
      s.salary.min !== null ? `, paying ${formatSalary(s.salary.min, s.salary.max)}` : ""
    }. ${profile ? "The application process, tests and tips, " : ""}closing dates, universities and entry requirements. Free on ${site.name}.`,
    alternates: { canonical: `/employers/${g.slug}` },
  };
}

export default async function EmployerPage({ params }: PageProps<"/employers/[slug]">) {
  const g = getEmployer((await params).slug);
  if (!g) notFound();
  return <EmployerDetail group={g} stats={employerStats(g)} profile={getEmployerProfile(g.slug)} />;
}
