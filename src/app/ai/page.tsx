import { ExternalLinkIcon } from "lucide-react";
import type { Metadata } from "next";

import { CopyBlock } from "@/components/ai/copy-button";
import { AssistantLogo } from "@/components/ai/logos";
import { ContentCard } from "@/components/site/content-card";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { INSTALL, MCP_ID, MCP_URL } from "@/lib/connect";

export const metadata: Metadata = {
  title: "Use with AI: Claude, ChatGPT and MCP",
  description: `Connect Claude, ChatGPT or your coding assistant to ${site.name}'s degree apprenticeship listings and course with our free MCP server. No sign-in.`,
  alternates: { canonical: "/ai" },
};

const TOOLS = [
  { name: "search_roles", does: "Search listings by keyword, sector, level, distance from a town, minimum pay and closing date." },
  { name: "get_role", does: "Full details of one role: salary, dates, entry requirements and description." },
  { name: "list_filters", does: "Valid sectors and levels, and the most common locations, with counts." },
  { name: "search_courses", does: "Search every Level 6 and 7 apprenticeship course by job, skill or subject." },
  { name: "get_course", does: "What you'd learn on a course, its length and who's hiring for it." },
  { name: "list_guides", does: "Lessons from our free course, and our practice tests." },
  { name: "get_guide", does: "The full text of a lesson, such as how to prepare for a video interview." },
];

const PROMPTS = [
  "Find software engineering degree apprenticeships near Manchester that close in the next month.",
  "Which open Level 6 engineering apprenticeships pay the most? Show salaries and closing dates.",
  "I'm predicted ABB in Maths, Physics and Chemistry. Which open roles could suit me, and why?",
  "Using the video interview lesson, give me five practice questions for this role, then mark my answers.",
];

const NO_MCP_PROMPT = `Use the degree apprenticeship data from ${site.name}. A summary of the site is at ${site.url}/llms.txt and every listing is at ${site.url}/roles.json. Only use information from those pages, and include each role's link.`;

function Steps({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="ml-5 list-decimal space-y-2 text-[15px] leading-relaxed text-foreground/90 marker:text-muted-foreground">
      {items.map((item, i) => (
        <li key={i} className="pl-1">
          {item}
        </li>
      ))}
    </ol>
  );
}

function DocsLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-brand">
      {children} <ExternalLinkIcon className="size-3.5" aria-hidden />
    </a>
  );
}

export default function AiPage() {
  return (
    <PageShell>
      <PageHeader
        title="Use with AI"
        description={
          <>
            Connect Claude, ChatGPT or your coding assistant to our listings and course, then ask in plain English, such
            as &ldquo;find civil engineering apprenticeships in Leeds closing this month&rdquo;. It&apos;s free, needs no
            sign-in, and only reads public data.
          </>
        }
      />

      <div className="space-y-10">

        <Card className="bg-brand/5 dark:ring-brand/30"><CardContent><section aria-labelledby="server-url" className="space-y-3 bg-brand/5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="server-url" className="text-lg font-semibold tracking-tight">
              Our MCP server
            </h2>
            <Badge variant="secondary">Read-only · no sign-in</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            MCP (Model Context Protocol) is the standard way to give AI assistants access to tools and data. Paste this URL
            into any assistant that supports remote MCP servers:
          </p>
          <CopyBlock text={MCP_URL} label="Copy URL" />
        </section></CardContent></Card>

        <ContentCard id="claude" title="Claude">
          <Button nativeButton={false} render={<a href={INSTALL.claude} target="_blank" rel="noopener noreferrer" />}>
            <AssistantLogo name="claude" className="size-4" />
            Add to Claude
          </Button>
          <p className="text-[15px] leading-relaxed text-foreground/90">
            This opens Claude with our details filled in. Check them, choose <strong>Add</strong>, then start a chat and
            turn the connector on.
          </p>
          <p className="text-sm text-muted-foreground">
            Works on every Claude plan; the free plan allows one custom connector. On Team and Enterprise, an owner has to
            add it first. If the link doesn&apos;t fill things in, choose <strong>Add custom connector</strong> on
            Claude&apos;s connectors page and paste the URL above.
          </p>
          <DocsLink href="https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp">
            Claude&apos;s guide to custom connectors
          </DocsLink>
        </ContentCard>

        <ContentCard id="chatgpt" title="ChatGPT">
          <Button nativeButton={false} render={<a href={`https://chatgpt.com/?q=${encodeURIComponent(NO_MCP_PROMPT)}`} target="_blank" rel="noopener noreferrer" />}>
            <AssistantLogo name="openai" className="size-4" />
            Ask ChatGPT
          </Button>
          <p className="text-[15px] leading-relaxed text-foreground/90">
            This opens a chat that points ChatGPT at our listings, with nothing to set up. To add our server itself, on a
            computer:
          </p>
          <CopyBlock text={MCP_URL} label="Copy URL" />
          <Steps
            items={[
              <>
                Open <a href="https://chatgpt.com/plugins" target="_blank" rel="noopener noreferrer" className="text-brand">chatgpt.com/plugins</a>, select
                the plus button, then <strong>Add custom MCP server</strong>.
              </>,
              <>
                Name it <strong>{site.name}</strong>, paste this URL as the <strong>Server URL</strong> and choose{" "}
                <strong>No authentication</strong>.
              </>,
              <>
                Choose <strong>Create as a plugin</strong> and install it. Then type @ in a chat to use it.
              </>,
            ]}
          />
          <p className="text-sm text-muted-foreground">
            OpenAI lists this for Business, Enterprise and Edu plans, where an admin may need to add it. You may not see
            the option on other plans.
          </p>
          <DocsLink href="https://help.openai.com/en/articles/12584461-developer-mode-and-mcp-apps-in-chatgpt">OpenAI&apos;s guide to custom MCP servers</DocsLink>
        </ContentCard>

        <ContentCard id="gemini" title="Gemini">
          <CopyBlock text={MCP_URL} label="Copy URL" />
          <Steps
            items={[
              <>Open <a href="https://gemini.google.com" target="_blank" rel="noopener noreferrer" className="text-brand">gemini.google.com</a> on a computer, then its settings, and find <strong>Connected Apps</strong>.</>,
              <>Add a custom app and paste this URL as the MCP server URL.</>,
              <>Once connected, it works on the web and in the mobile app.</>,
            ]}
          />
          <p className="text-sm text-muted-foreground">Needs a personal Google Account with History turned on. Google is still rolling this out, so you may not see it, especially on the free plan.</p>
          <DocsLink href="https://support.google.com/gemini/answer/17209137?hl=en&co=GENIE.Platform%3DDesktop">Google&apos;s guide to custom apps</DocsLink>
        </ContentCard>

        <ContentCard id="perplexity" title="Perplexity">
          <CopyBlock text={MCP_URL} label="Copy URL" />
          <Steps
            items={[
              <>Open <strong>Plugins</strong> in the sidebar and choose <strong>Add custom</strong>, then <strong>Add MCP connector</strong>.</>,
              <>Name it <strong>{site.name}</strong> and paste this URL as the MCP server URL. If it asks about authentication, none is needed.</>,
              <>Choose <strong>Add</strong>, then turn it on in a search.</>,
            ]}
          />
          <p className="text-sm text-muted-foreground">You may need a paid plan to add your own connector.</p>
          <DocsLink href="https://www.perplexity.ai/help-center/en/articles/13915507-adding-custom-remote-connectors">Perplexity&apos;s guide to custom connectors</DocsLink>
        </ContentCard>

        <ContentCard id="mistral" title="Mistral (Le Chat)">
          <CopyBlock text={MCP_URL} label="Copy URL" />
          <Steps
            items={[
              <>Open the Connectors page and choose <strong>Add Connector</strong>, then the <strong>Custom MCP Connector</strong> tab.</>,
              <>Name it <strong>{MCP_ID}</strong>, with no spaces, and paste this URL as the server URL.</>,
              <>Choose <strong>Connect</strong>.</>,
            ]}
          />
          <p className="text-sm text-muted-foreground">On a team plan, an admin has to add it.</p>
          <DocsLink href="https://docs.mistral.ai/le-chat/knowledge-integrations/connectors/mcp-connectors">Mistral&apos;s guide to MCP connectors</DocsLink>
        </ContentCard>

        <ContentCard id="grok" title="Grok">
          <CopyBlock text={MCP_URL} label="Copy URL" />
          <Steps
            items={[
              <>Open <a href="https://grok.com/connectors" target="_blank" rel="noopener noreferrer" className="text-brand">grok.com/connectors</a>, choose <strong>New Connector</strong>, then <strong>Custom</strong>.</>,
              <>Paste this URL as the MCP server URL. There&apos;s no sign-in.</>,
              <>Grok finds the tools itself, so you can start asking.</>,
            ]}
          />
          <p className="text-sm text-muted-foreground">On a business plan, an admin has to add it. You may need a paid plan.</p>
          <DocsLink href="https://docs.grok.com/grok/connectors">Grok&apos;s guide to connectors</DocsLink>
        </ContentCard>

        <ContentCard id="vscode" title="VS Code">
          <Button nativeButton={false} render={<a href={INSTALL.vscode} />}>
            <AssistantLogo name="vscode" className="size-4" />
            Add to VS Code
          </Button>
          <p className="text-sm text-muted-foreground">Opens VS Code for you to check and install, for use with GitHub Copilot. Or add this to <code className="font-mono text-[13px]">.vscode/mcp.json</code>:</p>
          <CopyBlock text={JSON.stringify({ servers: { [MCP_ID]: { type: "http", url: MCP_URL } } }, null, 2)} />
          <DocsLink href="https://code.visualstudio.com/docs/copilot/chat/mcp-servers">VS Code&apos;s MCP guide</DocsLink>
        </ContentCard>

        <ContentCard id="cursor" title="Cursor">
          <Button nativeButton={false} render={<a href={INSTALL.cursor} />}>
            <AssistantLogo name="cursor" className="size-4" />
            Add to Cursor
          </Button>
          <p className="text-sm text-muted-foreground">Opens Cursor for you to check and install. Or add this to your MCP settings file, which also works for most other MCP apps:</p>
          <CopyBlock text={JSON.stringify({ mcpServers: { [MCP_ID]: { url: MCP_URL } } }, null, 2)} />
          <DocsLink href="https://cursor.com/docs/mcp/install-links">Cursor&apos;s MCP guide</DocsLink>
        </ContentCard>

        <ContentCard id="lm-studio" title="LM Studio">
          <Button nativeButton={false} render={<a href={INSTALL.lmstudio} />}>
            <AssistantLogo name="lmstudio" className="size-4" />
            Add to LM Studio
          </Button>
          <p className="text-sm text-muted-foreground">Opens LM Studio for you to check and install. Needs version 0.3.17 or later.</p>
          <DocsLink href="https://lmstudio.ai/docs/app/mcp/deeplink">LM Studio&apos;s MCP guide</DocsLink>
        </ContentCard>

        <ContentCard id="claude-code" title="Claude Code">
          <p className="text-sm text-muted-foreground">Run this in your terminal.</p>
          <CopyBlock text={`claude mcp add --transport http ${MCP_ID} ${MCP_URL}`} />
        </ContentCard>

        <ContentCard id="codex" title="Codex">
          <p className="text-sm text-muted-foreground">Run this in your terminal.</p>
          <CopyBlock text={`codex mcp add ${MCP_ID} --url ${MCP_URL}`} />
          <DocsLink href="https://learn.chatgpt.com/docs/extend/mcp?surface=cli">Codex&apos;s MCP guide</DocsLink>
        </ContentCard>

        <ContentCard id="gemini-cli" title="Gemini CLI">
          <p className="text-sm text-muted-foreground">Run this in your terminal.</p>
          <CopyBlock text={`gemini mcp add --transport http ${MCP_ID} ${MCP_URL}`} />
          <DocsLink href="https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md">Gemini CLI&apos;s MCP guide</DocsLink>
        </ContentCard>

        <ContentCard id="any" title="Any other AI chat, without connecting">
          <p className="text-[15px] leading-relaxed text-foreground/90">
            If your assistant can browse the web, paste this at the start of your chat. Or download{" "}
            <a href="/roles.csv" className="text-brand">
              every listing as a spreadsheet
            </a>{" "}
            and upload it.
          </p>
          <CopyBlock text={NO_MCP_PROMPT} label="Copy prompt" prose />
        </ContentCard>

        <section aria-labelledby="tools" className="space-y-4">
          <h2 id="tools" className="text-center text-xl font-semibold tracking-tight">
            What your assistant can do
          </h2>
          <Card className="gap-0 py-0"><dl className="divide-y">
            {TOOLS.map((t) => (
              <div key={t.name} className="grid gap-1 p-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
                <dt className="font-mono text-[13px] text-brand">{t.name}</dt>
                <dd className="text-sm text-foreground/90">{t.does}</dd>
              </div>
            ))}
          </dl></Card>
        </section>

        <section aria-labelledby="prompts" className="space-y-4">
          <h2 id="prompts" className="text-center text-xl font-semibold tracking-tight">
            Things to ask
          </h2>
          <div className="grid gap-2">
            {PROMPTS.map((p) => (
              <CopyBlock key={p} text={p} prose />
            ))}
          </div>
        </section>

        <ContentCard title="Good to know">
          <ul className="ml-5 list-disc space-y-2 text-[15px] leading-relaxed text-foreground/90">
            <li>
              The server only reads public listings and lessons. It can&apos;t see your CV, test scores or anything else
              in your browser.
            </li>
            <li>AI assistants make mistakes. Always check dates and requirements on the employer&apos;s official page before applying.</li>
            <li>
              Developers can also use the <a href="/roles.json" className="text-brand">JSON</a> and{" "}
              <a href="/roles.csv" className="text-brand">CSV</a> downloads or{" "}
              <a href="/llms.txt" className="text-brand">llms.txt</a>. The server&apos;s code is{" "}
              <a href={`${site.repoUrl}/blob/main/src/lib/mcp.ts`} target="_blank" rel="noopener noreferrer" className="text-brand">
                open source
              </a>
              .
            </li>
          </ul>
        </ContentCard>
      </div>
    </PageShell>
  );
}
