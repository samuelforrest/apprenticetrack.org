import assert from "node:assert/strict";
import { test } from "node:test";

import { govukLocations, govukSalary, isoDate, programmeKey, titleCase } from "../scripts/import";

test("reads dates", () => {
  assert.equal(isoDate("Closes on Friday 5 March 2027 at 11:59pm"), "2027-03-05");
  assert.equal(isoDate("Closes soon"), null);
});

test("reads pay", () => {
  assert.deepEqual(govukSalary("£24,000.50 a year"), { salary: 24001, salaryMax: null, note: null });
  assert.equal(govukSalary("£20,000 to £25,000 a year").salaryMax, 25000);
  assert.equal(govukSalary("Competitive").note, "Competitive");
  assert.equal(govukSalary(null).salary, null);
});

test("reads towns, stepping over counties and postcodes", () => {
  const at = (...lines: string[]) => govukLocations(["Where you'll work", ...lines, "Training"]);
  assert.deepEqual(at("1 High Street", "Sandwich", "Kent", "CT13 9ND"), ["Sandwich"]);
  assert.deepEqual(at("1 Way, Dartford, Kent, DA2 6SN", "2 Road, Leeds, LS1 1AA"), ["Dartford", "Leeds"]);
  assert.deepEqual(at("Recruiting nationally"), []);
});

test("matches the same programme under different titles", () => {
  assert.equal(programmeKey("Project Management Degree Apprenticeship - Derby, UK", ["Derby"]), programmeKey("Level 6 Project Management Apprentice 2027"));
  assert.equal(titleCase("UNIVERSITY OF DERBY"), "University of Derby");
});
