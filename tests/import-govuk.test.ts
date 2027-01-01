import assert from "node:assert/strict";
import { test } from "node:test";

import { isoDate, locations, programmeKey, salary, titleCase } from "../scripts/import-govuk";

test("reads dates", () => {
  assert.equal(isoDate("Closes on Friday 5 March 2027 at 11:59pm"), "2027-03-05");
  assert.equal(isoDate("Closes soon"), null);
});

test("reads pay", () => {
  assert.deepEqual(salary("£24,000.50 a year"), { salary: 24001, salaryMax: null, note: null });
  assert.equal(salary("£20,000 to £25,000 a year").salaryMax, 25000);
  assert.equal(salary("Competitive").note, "Competitive");
  assert.equal(salary(null).salary, null);
});

test("reads towns, stepping over counties and postcodes", () => {
  const at = (...lines: string[]) => locations(["Where you'll work", ...lines, "Training"]);
  assert.deepEqual(at("1 High Street", "Sandwich", "Kent", "CT13 9ND"), ["Sandwich"]);
  assert.deepEqual(at("1 Way, Dartford, Kent, DA2 6SN", "2 Road, Leeds, LS1 1AA"), ["Dartford", "Leeds"]);
  assert.deepEqual(at("Recruiting nationally"), []);
});

test("matches the same programme under different titles", () => {
  assert.equal(programmeKey("Project Management Degree Apprenticeship - Derby, UK", ["Derby"]), programmeKey("Level 6 Project Management Apprentice 2027"));
  assert.equal(titleCase("UNIVERSITY OF DERBY"), "University of Derby");
});
