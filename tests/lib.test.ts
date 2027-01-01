import assert from "node:assert/strict";
import { test } from "node:test";

import { aboutText } from "@/lib/about";
import { daysBetween, deadlineStatus } from "@/lib/dates";
import { describeFilters, filtersToQuery, matchesFilters, NO_FILTERS, parseFilters } from "@/lib/filter";
import { jobPostingJsonLd } from "@/lib/job-posting";
import { sourceOf } from "@/lib/source";
import { role } from "./role";

const TODAY = "2027-01-01";

test("a role is open on its closing day and closed the day after", () => {
  assert.deepEqual(deadlineStatus({ opens: null, closes: TODAY }, TODAY), { kind: "open", daysLeft: 0 });
  assert.equal(deadlineStatus({ opens: null, closes: "2026-12-31" }, TODAY).kind, "closed");
  assert.equal(deadlineStatus({ opens: "2027-01-02", closes: null }, TODAY).kind, "not-open");
  // Across the clocks going forward.
  assert.equal(daysBetween("2027-03-27", "2027-03-29"), 2);
});

test("location matches exactly", () => {
  const nottingham = role({ locations: ["Nottingham"] });
  assert.equal(matchesFilters(nottingham, { ...NO_FILTERS, location: "Nottingham" }), true);
  assert.equal(matchesFilters(nottingham, { ...NO_FILTERS, location: "Derby" }), false);
});

test("filters survive a round trip through the URL, and junk is ignored", () => {
  const f = { q: "data", level: "6", sector: "Technology", location: "Derby" };
  assert.deepEqual(parseFilters(new URLSearchParams(filtersToQuery(f))), f);
  assert.deepEqual(parseFilters(new URLSearchParams("level=9&sector=x")), NO_FILTERS);
  assert.match(describeFilters(f), /in Derby/);
});

test("job data is only given for roles that are verifiably open", () => {
  const at = (o: Parameters<typeof role>[0]) => jobPostingJsonLd(role(o), TODAY);
  assert.ok(at({}));
  assert.equal(at({ closes: "2026-12-31" }), null);
  assert.equal(at({ opens: "2027-01-05" }), null);
  assert.ok(at({ closes: null, lastVerified: "2026-12-20" }));
  assert.equal(at({ closes: null, lastVerified: "2026-11-20" }), null);
  assert.equal(at({ closes: null, lastVerified: null }), null);
});

test("job data uses the posting date and safe HTML", () => {
  const raw = jobPostingJsonLd(role({ description: "**Hi** </script><script>alert(1)</script>" }), TODAY)!;
  assert.ok(!raw.includes("<"));
  const json = JSON.parse(raw);
  assert.equal(json.datePosted, "2026-12-01");
  assert.match(json.description, /<strong>Hi<\/strong>/);
  assert.ok(!json.description.includes("<script"));
});

test("only the employer's own site is described as such", () => {
  assert.match(sourceOf("https://www.gradcracker.com/hub/1").checkedAgainst, /Gradcracker/);
  assert.match(sourceOf("https://higherin.com/x").label, /Higherin/);
  assert.equal(sourceOf("https://www.findapprenticeship.service.gov.uk/x").kind, "govuk");
  assert.equal(sourceOf("https://careers.rolls-royce.com/x").kind, "employer");
});

test("key facts the card already shows are left out", () => {
  const facts = (...lines: string[]) => ["Intro.", "", "## Key facts", "", ...lines, "", "## How to apply", "", "Apply."].join("\n");
  const o = { starts: "2027-09-01", duration: "4 years", closes: null, rolling: true };
  const about = (...lines: string[]) => aboutText(role({ ...o, description: facts(...lines) }));
  assert.equal(
    about("- **Start:** September 2027", "- **Duration:** 4 years, with block release", "- **Hours:** 37 hours a week"),
    facts("- **Duration:** 4 years, with block release", "- **Hours:** 37 hours a week"),
  );
  // Different from the card, so worth showing.
  assert.match(about("- **Start date:** 1 October 2027")!, /October/);
  assert.equal(about("- **Start date:** 1 September 2027", "- **Duration:** 4 years"), "Intro.\n\n## How to apply\n\nApply.");
  assert.equal(aboutText(role({ description: "## Key facts" })), "");
  assert.equal(aboutText(role({ description: null })), null);
});
