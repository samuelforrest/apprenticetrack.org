import assert from "node:assert/strict";
import { test } from "node:test";

import { MODE_KEY, SITE_MODE_SCRIPT } from "@/lib/site-mode-script";

const run = (getItem: (key: string) => string | null) => {
  const document = { documentElement: { dataset: {} as Record<string, string> } };
  new Function("localStorage", "document", SITE_MODE_SCRIPT)({ getItem }, document);
  return document.documentElement.dataset.site;
};

test("visitors get the normal site unless they chose the full one", () => {
  assert.equal(run(() => null), "normal");
  assert.equal(run((key) => (key === MODE_KEY ? JSON.stringify("full") : null)), "full");
  assert.equal(run(() => JSON.stringify("normal")), "normal");
  assert.equal(run(() => { throw new Error("storage is blocked"); }), "normal");
});
