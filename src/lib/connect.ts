// Links that add the MCP server (src/lib/mcp.ts) to AI assistants.
import type { LogoName } from "@/components/ai/logos";
import { site } from "@/config/site";

export const MCP_URL = `${site.url}/mcp`;

/** The server's name where spaces and capitals aren't allowed. */
export const MCP_ID = "apprenticetrack";

/** Links that open an app with the server filled in, ready to confirm. */
export const INSTALL = {
  // https://claude.com/docs/connectors/building/directory-vs-custom
  claude: `https://claude.ai/customize/connectors?${new URLSearchParams({ modal: "add-custom-connector", connectorName: site.name, connectorUrl: MCP_URL })}`,
  // https://cursor.com/docs/mcp/install-links
  cursor: `cursor://anysphere.cursor-deeplink/mcp/install?${new URLSearchParams({ name: MCP_ID, config: btoa(JSON.stringify({ url: MCP_URL })) })}`,
  // https://code.visualstudio.com/api/extension-guides/ai/mcp
  vscode: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: MCP_ID, type: "http", url: MCP_URL }))}`,
  // https://lmstudio.ai/docs/app/mcp/deeplink
  lmstudio: `lmstudio://add_mcp?${new URLSearchParams({ name: MCP_ID, config: btoa(JSON.stringify({ url: MCP_URL })) })}`,
};

/** The assistants offered on the home page. Each has a section with its `id` on /ai, used when there's no one-click link. */
export const ASSISTANTS: { id: string; name: string; logo: LogoName; href?: string }[] = [
  { id: "claude", name: "Claude", logo: "claude", href: INSTALL.claude },
  { id: "chatgpt", name: "ChatGPT", logo: "openai" },
];
