import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BestScore } from "@/components/tests/best-score";
import { PracticeIndex } from "@/components/tests/practice-index";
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

/** A test type's page: one grid of every practice test of that type. */
export function CategoryPage({ id }: { id: TestCategory }) {
  const c = category(id);
  return (
    <PracticeIndex
      title={`${c.label} tests`}
      description={c.description}
      items={testsIn(id).map((t) => ({
        href: testPath(t),
        title: shortTitle(t.title),
        description: t.description,
        meta: `${t.questions.length} questions · ${Math.round(t.timeLimit / 60)} min`,
        extra: <BestScore slug={t.slug} />,
      }))}
      note="Original practice questions, not taken from or endorsed by any test publisher or employer. Real tests vary."
    />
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
