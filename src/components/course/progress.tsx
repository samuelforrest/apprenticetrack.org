"use client";

import { ArrowRightIcon, CheckCircle2Icon, CircleIcon } from "lucide-react";
import Link from "@/components/site/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
    <CheckCircle2Icon className="size-5 shrink-0 text-brand" aria-label="Completed" />
  ) : (
    <CircleIcon className="size-5 shrink-0 text-muted-foreground/50" aria-label="Not completed" />
  );
}

/** Progress through the course, with a button to the first lesson not yet done. */
export function CourseProgress({ lessons }: { lessons: { slug: string; title: string }[] }) {
  const done = useDone();
  const n = done ? lessons.filter((l) => done.includes(l.slug)).length : 0;
  const pct = Math.round((n / lessons.length) * 100);
  const next = lessons.find((l) => !done?.includes(l.slug));
  return (
    <Card size="sm"><CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span className="font-medium">
            {done === null ? "Your progress" : `${n} of ${lessons.length} lessons complete`}
          </span>
          <span className="text-muted-foreground tabular-nums">{pct}%</span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Course progress"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
        </div>
      </div>
      {next ? (
        <Button className="shrink-0" nativeButton={false} render={<Link href={`/course/${next.slug}`} />}>
          {n === 0 ? "Start the course" : "Continue"}
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      ) : (
        <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-brand">
          <CheckCircle2Icon className="size-4" aria-hidden /> Course complete
        </span>
      )}
    </CardContent></Card>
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
