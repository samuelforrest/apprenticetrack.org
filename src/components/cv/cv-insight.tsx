"use client";

import { ChevronDownIcon, WandSparklesIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { analyseCv, type Rewrite } from "@/lib/cv/insight";
import type { Cv } from "@/lib/cv/types";
import { cn } from "@/lib/utils";

const tone = (score: number) => (score >= 80 ? "text-success" : score >= 60 ? "text-warning" : "text-destructive");

/** A score out of 100 for the CV being edited, with the checks behind it and suggested rewrites. */
export function CvInsight({ cv, pages, onApply }: { cv: Cv; pages: number; onApply: (r: Rewrite) => void }) {
  const [open, setOpen] = useState(false);
  const { score, checks, rewrites } = analyseCv(cv, pages);

  return (
    <Card className="gap-0 py-0"><section aria-labelledby="cv-check">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 p-4 text-left"
      >
        <span className={cn("text-2xl font-semibold tabular-nums", tone(score))}>
          {score}
          <span className="text-sm font-normal text-muted-foreground">/100</span>
        </span>
        <span className="min-w-0 flex-1">
          <span id="cv-check" className="block font-medium">CV check</span>
          <span className="block text-xs text-muted-foreground">
            {rewrites.length ? `${rewrites.length} suggestion${rewrites.length === 1 ? "" : "s"} to improve it` : "No suggestions: nice work"}
          </span>
        </span>
        <ChevronDownIcon className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div className="space-y-5 border-t p-4">
          <ul className="space-y-2 text-sm">
            {checks.map((c) => (
              <li key={c.label} className="grid grid-cols-[1fr_auto] gap-x-3">
                <span className="font-medium">{c.label}</span>
                <span className={cn("tabular-nums", c.points === c.max ? "text-success" : "text-muted-foreground")}>
                  {c.points}/{c.max}
                </span>
                <span className="col-span-2 text-xs text-muted-foreground">{c.detail}</span>
              </li>
            ))}
          </ul>

          {rewrites.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Suggested rewrites</h3>
              <ul className="space-y-3">
                {rewrites.map((r, i) => (
                  <li key={`${r.entryId}-${i}`} className="space-y-2 rounded-lg border bg-background/40 p-3 text-sm">
                    <p className="text-muted-foreground line-through decoration-muted-foreground/50">{r.original}</p>
                    {r.suggestion && <p className="font-medium">{r.suggestion}</p>}
                    <p className="text-xs text-muted-foreground">{r.reason}</p>
                    {r.suggestion && (
                      <Button size="sm" variant="outline" onClick={() => onApply(r)}>
                        <WandSparklesIcon data-icon="inline-start" /> Apply
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            The check follows common UK careers advice and runs in your browser. It looks at how your CV is written, not
            whether it&apos;s right for a particular role, so tailor it to each employer too.
          </p>
        </div>
      )}
    </section></Card>
  );
}
