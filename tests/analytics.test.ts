import assert from "node:assert/strict";
import { test } from "node:test";

import { canRecord } from "@/lib/analytics";

test("replay records browsing pages only", () => {
  for (const path of ["/", "/roles", "/roles/some-role", "/courses", "/courses/some-course"]) {
    assert.equal(canRecord(path), true, path);
  }
  for (const path of ["/privacy", "/rolesomething", "/a-new-page"]) {
    assert.equal(canRecord(path), false, path);
  }
});
