"use client";

import { CheckCircle2Icon, CircleIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { createLocalStore } from "@/lib/local-store";
import { cn } from "@/lib/utils";

const store = createLocalStore<string[]>("course:done:v1", [], (v) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [],
);

export const useDone = store.useValue;

export function toggleDone(slug: string) {
  store.update((done) => (done.includes(slug) ? done.filter((s) => s !== slug) : [...done, slug]));
}

/** A tick next to a lesson in the course outline. */
export function LessonTick({ slug }: { slug: string }) {
  const done = useDone();
  const isDone = done?.includes(slug) ?? false;
  return isDone ? (
    <CheckCircle2Icon className="size-5 shrink-0 text-primary" aria-label="Completed" />
  ) : (
    <CircleIcon className="size-5 shrink-0 text-muted-foreground/50" aria-label="Not completed" />
  );
}

export function CourseProgress({ total }: { total: string[] }) {
  const done = useDone();
  if (done === null) return <div className="h-12" />;
  const n = total.filter((s) => done.includes(s)).length;
  const pct = Math.round((n / total.length) * 100);
  return (
    <div className="mx-auto w-full max-w-md space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium">
          {n} of {total.length} lessons complete
        </span>
        <span className="text-muted-foreground tabular-nums">{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Course progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** "Mark as complete" at the end of a lesson. */
export function MarkComplete({ slug }: { slug: string }) {
  const done = useDone();
  const isDone = done?.includes(slug) ?? false;
  return (
    <Button
      variant={isDone ? "secondary" : "default"}
      disabled={done === null}
      onClick={() => toggleDone(slug)}
      aria-pressed={isDone}
    >
      <CheckCircle2Icon className={cn(!isDone && "opacity-70")} />
      {isDone ? "Completed" : "Mark as complete"}
    </Button>
  );
}
