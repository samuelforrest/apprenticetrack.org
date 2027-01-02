import assert from "node:assert/strict";
import { test } from "node:test";

import { site } from "@/config/site";
import { ASSISTANTS, MCP_URL } from "@/lib/connect";

test("the assistant links open the assistant with our address filled in", () => {
  const link = (id: string) => new URL(ASSISTANTS.find((a) => a.id === id)!.href);
  assert.equal(link("claude").searchParams.get("connectorUrl"), MCP_URL);
  assert.equal(link("chatgpt").host, "chatgpt.com");
  assert.ok(link("chatgpt").searchParams.get("q")!.includes(`${site.url}/roles.json`));
});
