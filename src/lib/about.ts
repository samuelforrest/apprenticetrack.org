import type { Role } from "@/lib/types";

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/**
 * A role's description for its page, without the "Key facts" lines that the card above it already
 * shows. Lines that say anything more are kept. The heading goes too if nothing is left under it.
 */
export function aboutText(o: Role): string | null {
  if (!o.description) return null;
  const starts = o.starts ? longDate.format(new Date(`${o.starts}T00:00:00Z`)) : null;
  const shown = new Set(
    [
      starts && `start date: ${starts}`,
      // "1 September 2027" also covers "September 2027".
      starts && `start: ${starts}`,
      starts && `start: ${starts.replace(/^\d+ /, "")}`,
      o.duration && `duration: ${o.duration}`,
      o.qualification && `training course: ${o.qualification}`,
      o.qualification && `qualification: ${o.qualification}`,
      o.salaryNote && `pay: ${o.salaryNote}`,
      // The card says "May close early" when there is also a closing date.
      o.rolling && o.closes && "deadline: may close early if there are lots of applicants",
    ].flatMap((line) => (line ? [line.toLowerCase()] : [])),
  );
  return o.description
    .replace(/^## Key facts$([\s\S]*?)(?=^## |(?![\s\S]))/m, (_, list: string) => {
      const kept = list
        .split("\n")
        .filter((line) => !shown.has(line.replace(/^- \*\*(.+?):\*\* /, "$1: ").trim().toLowerCase()))
        .join("\n")
        .trim();
      return kept ? `## Key facts\n\n${kept}\n\n` : "";
    })
    .trim();
}
