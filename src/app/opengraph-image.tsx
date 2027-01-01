import { getOpenRoles } from "@/lib/roles";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

export const alt = "UK degree apprenticeships in one place: free, open source, no sign-up";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  const open = getOpenRoles();
  return ogImage({
    eyebrow: "Free and open source",
    title: "UK degree apprenticeships in one place",
    subtitle: "Salaries, deadlines and entry requirements. No sign-up, no ads.",
    facts: [
      { label: "Open roles", value: String(open.length) },
      { label: "Employers", value: String(new Set(open.map((o) => o.company)).size) },
      { label: "Cost", value: "Free" },
    ],
  });
}
