import { formatDate, formatLocations, formatSalaryShort } from "@/lib/format";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";
import { getRole, getRoles } from "@/lib/roles";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Degree apprenticeship summary: salary, location and closing date";

export function generateStaticParams() {
  return getRoles().map((o) => ({ id: o.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const o = getRole((await params).id);
  if (!o) return new Response("Not found", { status: 404 });
  return ogImage({
    eyebrow: `Level ${o.level} degree apprenticeship`,
    title: o.title,
    subtitle: o.company,
    initial: o.company.slice(0, 1),
    facts: [
      { label: "Salary", value: formatSalaryShort(o.salary, o.salaryMax) },
      { label: "Location", value: formatLocations(o.locations, 1) },
      { label: "Closes", value: o.closes ? formatDate(o.closes) : o.rolling ? "Rolling" : "Not published" },
    ],
  });
}
