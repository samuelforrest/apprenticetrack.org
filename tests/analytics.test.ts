import assert from "node:assert/strict";
import { test } from "node:test";

import { canRecord } from "@/lib/analytics";

test("replay records browsing pages only", () => {
  for (const path of ["/", "/roles", "/roles/some-role", "/course/cover-letters", "/courses"]) {
    assert.equal(canRecord(path), true, path);
  }
  for (const path of ["/cv", "/cover-letter", "/interview", "/coach", "/saved", "/personality", "/personality/work",
    "/numerical-reasoning/finance", "/arctic-shores/full", "/rolesomething", "/a-new-page"]) {
    assert.equal(canRecord(path), false, path);
  }
});
