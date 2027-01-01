import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { ASSISTANTS, INSTALL, MCP_URL } from "@/lib/connect";

test("install links carry the server's address", () => {
  assert.equal(new URL(INSTALL.claude).searchParams.get("connectorUrl"), MCP_URL);
  assert.equal(JSON.parse(decodeURIComponent(INSTALL.vscode.split("?")[1])).url, MCP_URL);
  for (const link of [INSTALL.cursor, INSTALL.lmstudio]) {
    assert.deepEqual(JSON.parse(atob(new URL(link).searchParams.get("config")!)), { url: MCP_URL });
  }
});

test("every assistant on the home page has instructions on /ai", () => {
  const page = readFileSync("src/app/ai/page.tsx", "utf8");
  for (const { id } of ASSISTANTS) assert.ok(page.includes(`<ContentCard id="${id}"`), id);
});
