"use client";

import { ArrowLeftIcon, RotateCcwIcon, TriangleAlertIcon } from "lucide-react";
import Link from "@/components/site/link";
import { useEffect, useState } from "react";

import { PageHeader, PageShell } from "@/components/site/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createLocalStore, isRecord } from "@/lib/local-store";
import {
  band,
  inconsistencies,
  questionnaireMinutes,
  SCALE,
  scorePersonality,
  TRAITS,
  type Questionnaire,
  type Statement,
  type TraitId,
} from "@/lib/personality";
import { cn } from "@/lib/utils";

type Saved = { answers: Record<string, number>; at: string };

const validate = (v: unknown) => (isRecord(v) && isRecord(v.answers) && typeof v.at === "string" ? (v as Saved) : null);

// One saved result per questionnaire. The original keeps its first key so earlier results still show.
const stores = new Map<string, ReturnType<typeof createLocalStore<Saved | null>>>();
function storeFor(slug: string) {
  let store = stores.get(slug);
  if (!store) {
    store = createLocalStore<Saved | null>(slug === "work-style" ? "tests:personality:v1" : `tests:personality:${slug}:v1`, null, validate);
    stores.set(slug, store);
  }
  return store;
}

/** Whether this browser has a saved result for a questionnaire, for the index page. */
export function useHasResult(slug: string) {
  return storeFor(slug).useValue() !== null;
}

export function PersonalityQuestionnaire({ questionnaire }: { questionnaire: Questionnaire }) {
  const STATEMENTS = questionnaire.statements;
  const store = storeFor(questionnaire.slug);
  const saved = store.useValue();
  const [phase, setPhase] = useState<"intro" | "running" | "done">("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const statement = STATEMENTS[index];

  const answer = (value: number) => {
    const next = { ...answers, [statement.id]: value };
    setAnswers(next);
    if (index === STATEMENTS.length - 1) {
      store.write({ answers: next, at: new Date().toISOString() });
      setPhase("done");
      window.scrollTo({ top: 0 });
    } else {
      setIndex(index + 1);
    }
  };

  // Keys 1 to 5 answer, Backspace goes back: real questionnaires are long, so make them quick.
  useEffect(() => {
    if (phase !== "running") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 5) answer(n);
      if (e.key === "Backspace" && index > 0) setIndex(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const start = () => {
    setAnswers({});
    setIndex(0);
    setPhase("running");
  };

  if (phase === "done") return <Results answers={answers} statements={STATEMENTS} onRetry={start} />;

  if (phase === "intro") {
    return (
      <PageShell>
        <PageHeader
          title={questionnaire.title}
          description={`${questionnaire.description} Then see your profile and what employers look for.`}
          actions={
            <>
              <Button size="lg" onClick={start}>Start: about {questionnaireMinutes(questionnaire)} minutes</Button>
              {saved && (
                <Button size="lg" variant="outline" onClick={() => { setAnswers(saved.answers); setPhase("done"); }}>
                  See your last result
                </Button>
              )}
            </>
          }
        />
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["No right answers", "Answer as you are at work or school, not how you think an employer wants you to be."],
            ["Go with your first reaction", "Real questionnaires are often untimed, but overthinking makes answers inconsistent."],
            ["Private", "Your answers stay in this browser. Nothing is sent to us."],
          ].map(([title, body]) => (
            <Card size="sm" key={title}><CardContent className="space-y-1">
              <p className="font-medium">{title}</p>
              <p className="text-sm text-muted-foreground">{body}</p>
            </CardContent></Card>
          ))}
        </div>
        <p className="mx-auto max-w-2xl text-center text-sm text-muted-foreground">
          This is a practice questionnaire with original statements, built on the five broad traits most workplace
          questionnaires measure. It isn&apos;t a validated psychometric test, so use the results for reflection.
        </p>
      </PageShell>
    );
  }

  const progress = Math.round((index / STATEMENTS.length) * 100);
  return (
    <div className="space-y-8 py-6">
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="font-medium">
            {index + 1} <span className="text-muted-foreground">of {STATEMENTS.length}</span>
          </span>
          <span className="text-muted-foreground">Keys 1 to 5 answer</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Questionnaire progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-primary transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <p className="min-h-20 text-center text-xl font-medium text-balance md:text-2xl" aria-live="polite">
        {statement.text}
      </p>

      <div className="grid gap-2 sm:grid-cols-5" role="group" aria-label="How much do you agree?">
        {SCALE.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => answer(i + 1)}
            className={cn(
              "rounded-lg border bg-card px-3 py-3 text-sm transition-colors hover:border-brand/50 hover:bg-brand/5",
              answers[statement.id] === i + 1 && "border-brand bg-brand/10",
            )}
          >
            <span className="mr-1.5 text-xs text-muted-foreground sm:block sm:mr-0">{i + 1}</span>
            {label}
          </button>
        ))}
      </div>

      <div className="flex justify-between">
        <Button variant="ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <ArrowLeftIcon /> Back
        </Button>
        <Button variant="ghost" className="text-muted-foreground" onClick={() => setPhase("intro")}>
          Quit
        </Button>
      </div>
    </div>
  );
}

function Results({
  answers,
  statements,
  onRetry,
}: {
  answers: Record<string, number>;
  statements: Statement[];
  onRetry: () => void;
}) {
  const scores = scorePersonality(answers, statements);
  const clashes = inconsistencies(answers, statements);

  return (
    <PageShell>
      <PageHeader
        title="Your work-style profile"
        description="Where your answers place you on each trait. There are no good or bad profiles: employers compare results with what a role needs, and use them to choose interview questions."
        actions={
          <>
            <Button variant="outline" onClick={onRetry}>
              <RotateCcwIcon /> Take it again
            </Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/course/personality-questionnaires" />}>
              How employers use these
            </Button>
          </>
        }
      />

      {clashes >= Math.ceil(statements.length * 0.15) && (
        <Alert className="border-warning/40 bg-warning/10">
          <TriangleAlertIcon className="text-warning" aria-hidden />
          <AlertTitle>Your answers aren&apos;t consistent</AlertTitle>
          <AlertDescription>
            Some of your answers point in opposite directions, such as agreeing both that you plan ahead and that you
            leave things unfinished. Real questionnaires check for this, and an inconsistent profile can count against
            you. Answering honestly and quickly is the best way to stay consistent.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {TRAITS.map((t) => (
          <TraitResult key={t.id} id={t.id} score={scores[t.id]} />
        ))}
      </div>
    </PageShell>
  );
}

function TraitResult({ id, score }: { id: TraitId; score: number }) {
  const t = TRAITS.find((x) => x.id === id)!;
  const b = band(score);
  return (
    <Card size="sm"><CardContent><section className="space-y-3" aria-labelledby={`trait-${id}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={`trait-${id}`} className="text-lg font-semibold tracking-tight">{t.label}</h2>
        <span className="text-sm text-muted-foreground capitalize">{b}</span>
      </div>
      <p className="text-sm text-muted-foreground">{t.measures}</p>
      <div className="relative h-2 rounded-full bg-muted" aria-label={`${t.label}: ${score} out of 100`} role="img">
        <div className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${Math.max(score, 3)}%` }} />
      </div>
      <p className="text-sm">{b === "low" ? t.low : b === "high" ? t.high : "You sit between the two ends, so you can probably adapt to what a role or team needs. Have an example ready that shows each side."}</p>
      <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">At work: </span>{t.atWork}</p>
    </section></CardContent></Card>
  );
}

/** "Taken" on the index card once this browser has a result for the questionnaire. */
export function PersonalityTaken({ slug }: { slug: string }) {
  return useHasResult(slug) ? <span className="text-xs font-medium text-brand">Taken</span> : null;
}
