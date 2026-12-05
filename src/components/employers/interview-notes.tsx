"use client";

import { CheckIcon, PrinterIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createLocalStore, isRecord, recordOf } from "@/lib/local-store";
import { cn } from "@/lib/utils";

type Prep = { notes: string; done: string[] };

const isPrep = (v: unknown): v is Prep =>
  isRecord(v) && typeof v.notes === "string" && Array.isArray(v.done) && v.done.every((x) => typeof x === "string");

const store = createLocalStore<Record<string, Prep>>("employers:prep:v1", {}, recordOf(isPrep));

const update = (slug: string, patch: Partial<Prep>) =>
  store.update((all) => ({ ...all, [slug]: { ...(all[slug] ?? { notes: "", done: [] }), ...patch } }));

/** A research checklist and private notes for one employer, kept in this browser. */
export function InterviewPrep({ slug, name, checklist }: { slug: string; name: string; checklist: string[] }) {
  const all = store.useValue();
  const prep = all?.[slug] ?? { notes: "", done: [] };
  const toggle = (item: string) =>
    update(slug, { done: prep.done.includes(item) ? prep.done.filter((x) => x !== item) : [...prep.done, item] });

  return (
    <div className="space-y-4 rounded-2xl border p-5 text-sm print:border-0 print:p-0">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">Your preparation</h3>
        <span className="text-muted-foreground tabular-nums">
          {prep.done.filter((d) => checklist.includes(d)).length}/{checklist.length}
        </span>
      </div>
      <ul className="space-y-1.5">
        {checklist.map((item) => {
          const done = prep.done.includes(item);
          return (
            <li key={item}>
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                disabled={all === null}
                onClick={() => toggle(item)}
                className="flex w-full items-start gap-2.5 rounded-md px-1 py-1 text-left hover:bg-muted/50"
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border",
                    done && "border-primary bg-primary text-primary-foreground",
                  )}
                  aria-hidden
                >
                  {done && <CheckIcon className="size-3" />}
                </span>
                <span className={cn(done && "text-muted-foreground line-through")}>{item}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <label className="grid gap-1.5">
        <span className="font-medium">Notes</span>
        <Textarea
          rows={5}
          disabled={all === null}
          value={prep.notes}
          onChange={(e) => update(slug, { notes: e.target.value })}
          placeholder={`What interests you about ${name}, a project to mention, questions to ask…`}
          className="print:hidden"
        />
        {/* Textareas don't print their full contents, so print the notes as text instead. */}
        {prep.notes && <p className="hidden whitespace-pre-line print:block">{prep.notes}</p>}
        <span className="text-xs text-muted-foreground print:hidden">Saved in this browser only.</span>
      </label>
    </div>
  );
}

export function PrintButton() {
  return (
    <Button variant="outline" size="sm" className="print:hidden" onClick={() => window.print()}>
      <PrinterIcon data-icon="inline-start" /> Print or save as PDF
    </Button>
  );
}
