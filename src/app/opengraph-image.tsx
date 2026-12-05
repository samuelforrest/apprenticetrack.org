import { getEmployers, getRoles } from "@/lib/roles";
import { OG_SIZE, OG_TYPE, ogImage } from "@/lib/og";

export const alt = "Every UK degree apprenticeship in one place: free, open source, no sign-up";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogImage({
    eyebrow: "Free and open source",
    title: "Every UK degree apprenticeship in one place",
    subtitle: "Salaries, deadlines and entry requirements. No sign-up, no ads.",
    facts: [
      { label: "Listings", value: String(getRoles().length) },
      { label: "Employers", value: String(getEmployers().length) },
      { label: "Cost", value: "Free" },
    ],
  });
}
