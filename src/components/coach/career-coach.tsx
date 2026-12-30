"use client";

import { ExternalLinkIcon } from "lucide-react";
import Link from "@/components/site/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { CopyButton } from "@/components/ai/copy-button";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ASSISTANTS, buildPrompt, GOALS, type CoachRole } from "@/lib/coach";
import { cn } from "@/lib/utils";

const label = (o: CoachRole) => `${o.title} · ${o.company}`;

export function CareerCoach({ roles }: { roles: CoachRole[] }) {
  const params = useSearchParams();
  const initialRole = roles.find((r) => r.id === params.get("role")) ?? null;
  const [goalId, setGoalId] = useState(initialRole ? "mock" : GOALS[0].id);
  const [role, setRole] = useState<CoachRole | null>(initialRole);
  const [roleQuery, setRoleQuery] = useState(initialRole ? label(initialRole) : "");
  const [about, setAbout] = useState("");

  const byLabel = useMemo(() => new Map(roles.map((o) => [label(o), o])), [roles]);
  const goal = GOALS.find((g) => g.id === goalId)!;
  const prompt = buildPrompt(goal, role, about);
  const missingRole = goal.needsRole && !role;

  return (
    <PageShell>
      <PageHeader
        title="Career coach"
        description="Get personal coaching from the AI assistant you already use. Choose what you need help with, and we'll write a detailed brief with the role's details and our listings for Claude or ChatGPT to work from. Free, and nothing is sent to us."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-6">
          <fieldset className="space-y-2">
            <legend className="mb-2 font-medium">1. What do you need help with?</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={g.id === goalId}
                  onClick={() => setGoalId(g.id)}
                  className={cn(
                    "rounded-lg border bg-card p-3 text-left text-sm transition-colors hover:border-brand/50",
                    g.id === goalId && "border-brand bg-brand/10",
                  )}
                >
                  <span className="font-medium">{g.label}</span>
                  <span className="block text-muted-foreground">{g.description}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <label className="grid gap-1.5">
            <span className="font-medium">2. Choose a role {goal.needsRole ? "" : <span className="font-normal text-muted-foreground">(optional)</span>}</span>
            <Input
              list="coach-roles"
              value={roleQuery}
              placeholder="Search listed roles, e.g. Arup civil engineering"
              onChange={(e) => {
                setRoleQuery(e.target.value);
                setRole(byLabel.get(e.target.value) ?? null);
              }}
            />
            <datalist id="coach-roles">
              {roles.map((o) => (
                <option key={o.id} value={label(o)} />
              ))}
            </datalist>
          </label>

          <label className="grid gap-1.5">
            <span className="font-medium">
              3. About you <span className="font-normal text-muted-foreground">(optional)</span>
            </span>
            <Textarea
              rows={4}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="e.g. Year 13, predicted ABB in Maths, Physics and Chemistry. Interested in engineering, happy to move anywhere in the North West. Part-time job in a café."
            />
            <span className="text-xs text-muted-foreground">Don&apos;t include your name, address or contact details.</span>
          </label>
        </div>

        <div className="space-y-3 lg:sticky lg:top-16">
          <p className="font-medium">4. Open it in your assistant</p>
          <pre tabIndex={0} aria-label="Your prompt" className="max-h-80 overflow-y-auto rounded-xl border bg-muted/40 p-4 text-xs whitespace-pre-wrap">{prompt}</pre>
          {missingRole && <p className="text-sm text-warning">Choose a role first: this kind of coaching is about a specific application.</p>}
          <div className="flex flex-wrap gap-2">
            {ASSISTANTS.map((a) => (
              <Button
                key={a.id}
                disabled={missingRole}
                nativeButton={false}
                render={<a href={missingRole ? undefined : a.url(prompt)} target="_blank" rel="noopener noreferrer" />}
              >
                {a.label} <ExternalLinkIcon />
              </Button>
            ))}
            <CopyButton text={prompt} label="Copy for another assistant" />
          </div>
          <p className="text-xs text-muted-foreground">
            You&apos;ll need an account with the assistant you choose; both have free plans. AI can make mistakes, so check
            facts against the listing and the employer&apos;s site. For live listings inside your assistant,{" "}
            <Link href="/ai" className="text-brand">
              connect our MCP server
            </Link>
            .
          </p>
        </div>
      </div>
    </PageShell>
  );
}
