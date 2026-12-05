import { formatSalaryShort } from "@/lib/format";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";
import { getUniversity, getUniversities } from "@/lib/roles";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Degree apprenticeships: number of roles, salary range and locations";

export function generateStaticParams() {
  return getUniversities().map((g) => ({ slug: g.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const g = getUniversity((await params).slug);
  if (!g) return new Response("Not found", { status: 404 });
  const pay = g.roles.flatMap((o) => (o.salary !== null ? [o.salary, o.salaryMax ?? o.salary] : []));
  return ogImage({
    eyebrow: "University or training provider",
    title: `Degree apprenticeships with ${g.name}`,
    initial: undefined,
    facts: [
      { label: "Roles", value: String(g.roles.length) },
      { label: "Salary", value: pay.length ? formatSalaryShort(Math.min(...pay), Math.max(...pay)) : "Not published" },
      { label: "Locations", value: g.locations.length ? `${g.locations.length}` : "Not published" },
    ],
  });
}
