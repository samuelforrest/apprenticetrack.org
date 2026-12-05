import { ArrowRightIcon, DumbbellIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { CourseProgress, LessonTick } from "@/components/course/progress";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { COURSE_SLUGS, MODULES } from "@/lib/course";
import { getGuide } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Free degree apprenticeship course",
  description:
    "A free course on getting a degree apprenticeship: choosing a route, CVs and cover letters, online tests, interviews and assessment centres, with practice tools for every module.",
  alternates: { canonical: "/course" },
};

export default function CoursePage() {
  return (
    <PageShell>
      <PageHeader
        title="The degree apprenticeship course"
        description={`Everything you need to go from "what is a degree apprenticeship?" to an offer, in ${MODULES.length} modules and ${COURSE_SLUGS.length} short lessons, each with a tool to practise with. Free, with no sign-up: your progress is kept in this browser.`}
        actions={<CourseProgress total={COURSE_SLUGS} />}
      />

      <ol className="mx-auto max-w-3xl space-y-4">
        {MODULES.map((m) => (
          <li key={m.id} className="space-y-4 rounded-xl border bg-card p-5 md:p-6">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold tracking-tight">{m.title}</h2>
              <p className="text-sm text-muted-foreground">{m.summary}</p>
            </div>
            <ul className="-mx-2 divide-y divide-border/60">
              {m.lessons.map(({ slug }) => {
                const g = getGuide(slug);
                if (!g) return null;
                return (
                  <li key={slug}>
                    <Link href={`/guides/${slug}`} className="group flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-muted/50">
                      <LessonTick slug={slug} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium group-hover:text-primary">{g.title}</span>
                        <span className="block text-sm text-muted-foreground">{g.readingMinutes} min read</span>
                      </span>
                      <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t pt-4 text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <DumbbellIcon className="size-4" aria-hidden /> Practise
              </span>
              {m.practice.map((p) => (
                <Link key={p.href} href={p.href} className="text-primary hover:underline">
                  {p.label}
                </Link>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}
