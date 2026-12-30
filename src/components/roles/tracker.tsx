"use client";

import { ChevronDownIcon, StickyNoteIcon } from "lucide-react";
import Link from "@/components/site/link";
import { useState } from "react";

import { CompanyLogo } from "@/components/roles/company-logo";
import { DeadlineBadge } from "@/components/roles/deadline-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { isFinished, setNotes, setStage, STAGES, type Stage, type Tracked, useTracker } from "@/lib/tracker";
import type { RoleSummary } from "@/lib/types";
import { cn } from "@/lib/utils";

const STAGE_ITEMS = STAGES.map((s) => ({ value: s.id, label: s.label }));

/** Saved roles as an application tracker: a stage and private notes for each, kept in this browser. */
export function Tracker({ roles }: { roles: RoleSummary[] }) {
  const tracker = useTracker();
  if (tracker === null) return null;

  const stageOf = (id: string): Stage => tracker[id]?.stage ?? "interested";
  const active = roles.filter((o) => !isFinished(stageOf(o.id)));
  const finished = roles.filter((o) => isFinished(stageOf(o.id)));
  const counts = STAGES.map((s) => ({ ...s, count: roles.filter((o) => stageOf(o.id) === s.id).length })).filter((s) => s.count > 0);

  return (
    <div className="space-y-6">
      <ul className="flex flex-wrap gap-2 text-sm" aria-label="Applications by stage">
        {counts.map((s) => (
          <li key={s.id} className="rounded-full border bg-card px-3 py-1">
            {s.label} <span className="font-semibold tabular-nums">{s.count}</span>
          </li>
        ))}
      </ul>

      <Card className="gap-0 py-0"><div className="divide-y">
        {active.map((o) => (
          <Row key={o.id} role={o} tracked={tracker[o.id]} />
        ))}
        {active.length === 0 && <p className="p-5 text-sm text-muted-foreground">No applications in progress.</p>}
      </div></Card>

      {finished.length > 0 && (
        <section className="space-y-3" aria-labelledby="finished">
          <h3 id="finished" className="font-semibold">Finished</h3>
          <Card className="gap-0 py-0 opacity-80"><div className="divide-y">
            {finished.map((o) => (
              <Row key={o.id} role={o} tracked={tracker[o.id]} />
            ))}
          </div></Card>
        </section>
      )}
    </div>
  );
}

function Row({ role: o, tracked }: { role: RoleSummary; tracked: Tracked | undefined }) {
  const [open, setOpen] = useState(false);
  const stage = tracked?.stage ?? "interested";
  const notes = tracked?.notes ?? "";

  return (
    <div className="space-y-3 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <CompanyLogo src={o.logoUrl} name={o.company} />
          <div className="min-w-0">
            <Link href={`/roles/${o.id}`} className="line-clamp-1 font-medium hover:text-brand">
              {o.title}
            </Link>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span>{o.company}</span>
              {!isFinished(stage) && <DeadlineBadge opens={o.opens} closes={o.closes} rolling={o.rolling} />}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select items={STAGE_ITEMS} value={stage} onValueChange={(v) => v && setStage(o.id, v as Stage)}>
            <SelectTrigger className="w-48" aria-label={`Stage for ${o.title} at ${o.company}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STAGE_ITEMS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            className={cn(
              "flex h-8 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
              notes && "text-brand",
            )}
          >
            <StickyNoteIcon className="size-4" aria-hidden />
            Notes
            <ChevronDownIcon className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
        </div>
      </div>
      {open && (
        <div className="space-y-1.5 sm:pl-13">
          <Textarea
            aria-label={`Notes for ${o.title} at ${o.company}`}
            placeholder="Test dates, interview questions you were asked, people you spoke to…"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(o.id, e.target.value)}
          />
          {tracked && <p className="text-xs text-muted-foreground">Last updated {formatDate(tracked.updated.slice(0, 10))}</p>}
        </div>
      )}
    </div>
  );
}
