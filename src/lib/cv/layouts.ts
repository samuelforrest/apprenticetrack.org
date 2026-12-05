// CV layouts. Every size is in PDF points, shared by the PDF (cv-pdf.tsx) and the on-screen
// preview (cv-preview.tsx), so the two always match. All are single-column with real text,
// which applicant tracking systems read reliably.

export type LayoutId = "classic" | "modern" | "compact";

export type Layout = {
  id: LayoutId;
  label: string;
  description: string;
  base: number;
  name: number;
  headline: number;
  contact: number;
  heading: number;
  paddingX: number;
  paddingY: number;
  sectionGap: number;
  entryGap: number;
  accent: string;
  /** Uppercase headings with a rule underneath, or coloured headings without one. */
  headingStyle: "rule" | "colour";
};

export const LAYOUTS: Layout[] = [
  {
    id: "classic",
    label: "Classic",
    description: "Black and white with ruled headings. Safe for any employer.",
    base: 9.5,
    name: 20,
    headline: 10.5,
    contact: 9,
    heading: 10.5,
    paddingX: 42,
    paddingY: 36,
    sectionGap: 12,
    entryGap: 6,
    accent: "#111111",
    headingStyle: "rule",
  },
  {
    id: "modern",
    label: "Modern",
    description: "A blue accent on your name and headings. Good for tech and creative roles.",
    base: 9.5,
    name: 22,
    headline: 10.5,
    contact: 9,
    heading: 11,
    paddingX: 42,
    paddingY: 36,
    sectionGap: 13,
    entryGap: 6,
    accent: "#1d4ed8",
    headingStyle: "colour",
  },
  {
    id: "compact",
    label: "Compact",
    description: "Smaller text and margins to fit more on one page.",
    base: 8.75,
    name: 17,
    headline: 9.5,
    contact: 8.25,
    heading: 9.5,
    paddingX: 32,
    paddingY: 26,
    sectionGap: 9,
    entryGap: 4,
    accent: "#111111",
    headingStyle: "rule",
  },
];

export const getLayout = (id: LayoutId | undefined) => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
