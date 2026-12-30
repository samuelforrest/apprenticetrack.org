import { ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/site/link";

import { CourseProgress, LessonTick } from "@/components/course/progress";
import { GuideCard } from "@/components/guides/guide-card";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { Card } from "@/components/ui/card";
import { githubNewIssueUrl } from "@/config/site";
import { COURSE_SLUGS, MODULES } from "@/lib/course";
import { getGuide, getGuides } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Free degree apprenticeship course",
  description:
    "A free course on getting a degree apprenticeship: choosing a route, CVs and cover letters, online tests, interviews and assessment centres. No sign-up.",
  alternates: { canonical: "/course", types: { "text/markdown": "/course.md" } },
};

// Module titles carry their number ("1. …") for the lesson pages; here the number has its own circle.
const plainTitle = (title: string) => title.replace(/^\d+\.\s*/, "");

export default function CoursePage() {
  const lessons = COURSE_SLUGS.flatMap((slug) => {
    const g = getGuide(slug);
    return g ? [{ slug, title: g.title }] : [];
  });
  // Lessons written but not yet placed in a module still get listed, so nothing is hidden.
  const extra = getGuides().filter((g) => !COURSE_SLUGS.includes(g.slug));

  return (
    <PageShell>
      <PageHeader
        title="The course"
        description={`${lessons.length} short lessons, from "what is a degree apprenticeship?" to your first offer. Free, and your progress stays in this browser.`}
      />

      <div className="space-y-10">
        <CourseProgress lessons={lessons} />

        <ol className="space-y-10">
          {MODULES.map((m, i) => (
            <li key={m.id} className="relative grid grid-cols-[1.75rem_1fr] gap-x-3 sm:grid-cols-[2rem_1fr] sm:gap-x-4">
              {/* The line joining each module to the next. */}
              {i < MODULES.length - 1 && (
                <span className="absolute top-10 bottom-[-2.5rem] left-3.5 w-px sm:left-4 -translate-x-1/2 bg-border" aria-hidden />
              )}
              <span className="relative flex size-7 items-center sm:size-8 justify-center rounded-full border bg-card text-sm font-semibold text-brand">
                {i + 1}
              </span>

              <div className="min-w-0 space-y-4">
                <div className="space-y-1 pt-1">
                  <h2 className="text-lg leading-tight font-semibold tracking-tight">{plainTitle(m.title)}</h2>
                  <p className="text-sm text-muted-foreground">{m.summary}</p>
                </div>

                <Card className="gap-0 py-0"><ul className="divide-y">
                  {m.lessons.map(({ slug }) => {
                    const g = getGuide(slug);
                    if (!g) return null;
                    return (
                      <li key={slug}>
                        <Link
                          href={`/course/${slug}`}
                          className="group flex items-center gap-3 px-3 py-3.5 transition-colors hover:bg-muted/50 sm:px-4"
                        >
                          <LessonTick slug={slug} />
                          <span className="min-w-0 flex-1 font-medium transition-colors group-hover:text-brand">{g.title}</span>
                          <span className="hidden shrink-0 text-xs text-muted-foreground tabular-nums sm:inline">{g.readingMinutes} min</span>
                          <ChevronRightIcon
                            className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand"
                            aria-hidden
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul></Card>

              </div>
            </li>
          ))}
        </ol>

        {extra.length > 0 && (
          <section aria-labelledby="more-lessons" className="space-y-4">
            <h2 id="more-lessons" className="text-lg font-semibold tracking-tight">
              More lessons
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {extra.map((g) => (
                <GuideCard key={g.slug} guide={g} />
              ))}
            </div>
          </section>
        )}

        <p className="border-t pt-6 text-center text-sm text-muted-foreground">
          Been through the process? Every lesson is a Markdown file on GitHub.{" "}
          <a
            href={githubNewIssueUrl("suggest-guide.yml")}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand underline-offset-4 hover:underline"
          >
            Suggest or write a lesson
          </a>
        </p>
      </div>
    </PageShell>
  );
}
