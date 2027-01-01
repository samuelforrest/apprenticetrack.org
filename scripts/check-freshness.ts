// Lists roles that may be out of date, as Markdown for a GitHub issue. Prints nothing if all is well.
//
//   bun run freshness
//
// A role with a closing date closes itself. One without stays open until somebody checks it.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROLES = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "content", "roles");
const MAX_AGE_DAYS = 30;
const today = new Date().toISOString().slice(0, 10);
const iso = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : typeof v === "string" ? v : null);

const stale = fs
  .readdirSync(ROLES)
  .filter((f) => f.endsWith(".md"))
  .map((file) => {
    const { data } = matter(fs.readFileSync(path.join(ROLES, file), "utf8"));
    return { file, name: `${data.company}: ${data.title}`, url: String(data.apply_url), closes: iso(data.closes), checked: iso(data.last_verified) };
  })
  .filter((r) => !r.closes && (!r.checked || (Date.parse(today) - Date.parse(r.checked)) / 86_400_000 > MAX_AGE_DAYS))
  .sort((a, b) => (a.checked ?? "").localeCompare(b.checked ?? "") || a.file.localeCompare(b.file));

if (stale.length) {
  console.log(`${stale.length} open roles have no closing date and haven't been checked in the last ${MAX_AGE_DAYS} days.

For each one, open the employer's page. If it's still open, set \`last_verified\` to today (and \`closes\`, if there's now a date). If it has closed, set \`closes\` to the day it closed, or today.
`);
  for (const r of stale) console.log(`- [ ] [${r.name}](${r.url}), last checked ${r.checked ?? "never"} (\`content/roles/${r.file}\`)`);
}
