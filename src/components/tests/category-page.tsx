import { ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader, PageShell } from "@/components/site/page-header";
import { BestScore } from "@/components/tests/best-score";
import { TestRunner } from "@/components/tests/test-runner";
import { CATEGORIES, CATEGORY_PATHS, getTestIn, shortTitle, testPath, testsIn, testSubSlug } from "@/lib/tests";
import type { TestCategory } from "@/lib/tests/types";

const category = (id: TestCategory) => CATEGORIES.find((c) => c.id === id)!;

/** Metadata for a test type's page, e.g. /numerical-reasoning. */
export function categoryMetadata(id: TestCategory): Metadata {
  const c = category(id);
  return {
    title: `Free ${c.label.toLowerCase()} practice tests`,
    description: `${c.description} Free ${c.label.toLowerCase()} practice for degree apprenticeship applications, with an explanation for every answer. No sign-up.`,
    alternates: { canonical: CATEGORY_PATHS[id] },
  };
}

/** A test type's page: what the test is, then each practice test in it. */
export function CategoryPage({ id }: { id: TestCategory }) {
  const c = category(id);
  return (
    <PageShell>
      <PageHeader
        title={`${c.label} tests`}
        description={`${c.description} Free, no sign-up, and your scores stay in your browser.`}
      />
      <ul className="mx-auto grid max-w-3xl gap-3">
        {testsIn(id).map((t) => (
          <li key={t.slug}>
            <Link
              href={testPath(t)}
              className="group flex items-center gap-4 rounded-xl border bg-card p-5 transition-colors hover:bg-muted/50"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-semibold tracking-tight transition-colors group-hover:text-primary">{shortTitle(t.title)}</p>
                <p className="text-sm text-muted-foreground">{t.description}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-0.5 text-xs text-muted-foreground tabular-nums">
                <span>
                  {t.questions.length} Qs · {Math.round(t.timeLimit / 60)} min
                </span>
                <BestScore slug={t.slug} />
              </div>
              <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mx-auto max-w-2xl text-center text-sm text-muted-foreground">
        All questions are original and written to mirror common assessment formats. They aren&apos;t taken from, or endorsed by,
        any test publisher or employer. Real tests vary, so check what each employer uses.
      </p>
    </PageShell>
  );
}

export const testStaticParams = (id: TestCategory) => testsIn(id).map((t) => ({ test: testSubSlug(t) }));

export function testMetadata(id: TestCategory, sub: string): Metadata {
  const t = getTestIn(id, sub);
  if (!t) return {};
  return {
    title: `${t.title}: free practice test`,
    description: `${t.description} Free ${category(id).label.toLowerCase()} practice with explanations for every answer.`,
    alternates: { canonical: testPath(t) },
  };
}

export function TestPage({ id, sub }: { id: TestCategory; sub: string }) {
  const t = getTestIn(id, sub);
  if (!t) notFound();
  return <TestRunner test={t} />;
}
