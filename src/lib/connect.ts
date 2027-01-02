// The home page's links into AI assistants.
import type { LogoName } from "@/components/ai/logos";
import { site } from "@/config/site";

export const MCP_URL = `${site.url}/mcp`;

// ChatGPT has no link that adds an MCP server, so its button starts a chat pointed at the listings.
const CHATGPT_PROMPT = `Help me find a UK degree apprenticeship using the data from ${site.name}. A summary of the site is at ${site.url}/llms.txt and every listing is at ${site.url}/roles.json. Only use information from those pages, and include each role's link. Start by asking me what subject, location and level I'm looking for.`;

export const ASSISTANTS: {
  id: string;
  label: string;
  logo: LogoName;
  href: string;
}[] = [
  {
    id: "claude",
    label: "Add to Claude",
    logo: "claude",
    // Opens Claude with the MCP server (src/lib/mcp.ts) filled in, ready to confirm.
    // https://claude.com/docs/connectors/building/directory-vs-custom
    href: `https://claude.ai/customize/connectors?${new URLSearchParams({ modal: "add-custom-connector", connectorName: site.name, connectorUrl: MCP_URL })}`,
  },
  {
    id: "chatgpt",
    label: "Add to ChatGPT",
    logo: "openai",
    href: `https://chatgpt.com/?q=${encodeURIComponent(CHATGPT_PROMPT)}`,
  },
];
