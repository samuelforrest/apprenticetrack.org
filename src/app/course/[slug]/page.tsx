import { ArrowLeftIcon, ArrowRightIcon, GraduationCapIcon, PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/site/link";
import { notFound } from "next/navigation";

import { MarkComplete } from "@/components/course/progress";
import { GuideCard } from "@/components/guides/guide-card";
import { Markdown } from "@/components/markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { githubEditUrl, site } from "@/config/site";
import { COURSE_SLUGS, MODULES, nextLesson } from "@/lib/course";
import { formatDate } from "@/lib/format";
import { getGuide, getGuides } from "@/lib/guides";

// Anything not pre-rendered is a real 404, not a soft one.
export const dynamicParams = false;

export function generateStaticParams() {
  return getGuides().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/course/[slug]">): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/course/${guide.slug}`, types: { "text/markdown": `/course/${guide.slug}.md` } },
    openGraph: { type: "article", title: guide.title, description: guide.description, publishedTime: guide.published, images: "/opengraph-image" },
  };
}

export default async function LessonPage({ params }: PageProps<"/course/[slug]">) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();

  // Same type first, then the rest, so readers keep finding related material.
  // The lessons that follow this one in the course (wrapping round), then any not yet in a module.
  const order = [...COURSE_SLUGS, ...getGuides().map((g) => g.slug).filter((s) => !COURSE_SLUGS.includes(s))];
  const at = order.indexOf(guide.slug);
  const more = [...order.slice(at + 1), ...order.slice(0, at)]
    .slice(0, 3)
    .flatMap((s) => getGuide(s) ?? []);

  // Guides that are lessons in the course get "Mark as complete" and a link to the next lesson.
  const inCourse = COURSE_SLUGS.includes(guide.slug);
  const lessonModule = MODULES.find((m) => m.lessons.some((l) => l.slug === guide.slug));
  const nextSlug = nextLesson(guide.slug);
  const next = nextSlug ? getGuide(nextSlug) : null;

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.published,
    ...(guide.updated && { dateModified: guide.updated }),
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  }).replace(/</g, "\\u003c");

  return (
    <div className="space-y-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <article className="min-w-0 space-y-8">
        <header className="space-y-4">
          <Link href="/course" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeftIcon className="size-3.5" aria-hidden /> Course
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{guide.title}</h1>
          <p className="text-lg text-muted-foreground">{guide.description}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
            <Badge variant="secondary">{lessonModule ? lessonModule.title : "Lesson"}</Badge>
            <span>{formatDate(guide.updated ?? guide.published)}</span>
            {guide.updated && <span>(updated)</span>}
            <span aria-hidden>·</span>
            <span>{guide.readingMinutes} min read</span>
          </div>
        </header>

        <Markdown
          className={
            "text-base leading-7 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:tracking-tight [&_h3]:mt-6 [&_h3]:text-base " +
            "[&_blockquote]:my-4 [&_blockquote]:border-brand/60 [&_blockquote]:italic [&_li]:pl-1 [&_ol]:space-y-2 [&_ul]:space-y-2"
          }
        >
          {guide.body}
        </Markdown>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t pt-6 text-sm text-muted-foreground">
          <span>Spotted something out of date or wrong?</span>
          <a
            href={githubEditUrl(guide.file)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-brand"
          >
            <PencilIcon className="size-3.5" aria-hidden /> Edit this lesson on GitHub
          </a>
        </footer>
      </article>

      {/* Same page width as the rest of the site; the article keeps a readable line length beside this. */}
      <aside className="space-y-4 lg:sticky lg:top-20">
          {inCourse && lessonModule && (
            <Card size="sm"><CardContent><section aria-label="Course" className="space-y-4">
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <GraduationCapIcon className="size-4" aria-hidden />
                <Link href="/course" className="hover:text-foreground">
                    Course
                </Link>
                <span aria-hidden>·</span>
                {lessonModule.title}
              </p>
              <div className="grid gap-2">
                <MarkComplete slug={guide.slug} />
                {next ? (
                    <Button variant="outline" className="h-auto justify-between py-2 text-left whitespace-normal" nativeButton={false} render={<Link href={`/course/${next.slug}`} />}>
                      Next: {next.title} <ArrowRightIcon />
                    </Button>
                ) : (
                    <Button variant="outline" nativeButton={false} render={<Link href="/course" />}>
                      Back to the course <ArrowRightIcon />
                    </Button>
                )}
              </div>
              {lessonModule.practice.length > 0 && (
                <p className="text-sm text-muted-foreground">
                    Practise:{" "}
                    {lessonModule.practice.map((p, i) => (
                      <span key={p.href}>
                        {i > 0 && " · "}
                        <Link href={p.href} className="text-brand">
                          {p.label}
                        </Link>
                      </span>
                    ))}
                </p>
              )}
            </section></CardContent></Card>
          )}

          <Card size="sm"><CardContent><section aria-labelledby="tools-aside" className="space-y-3 text-sm">
            <h2 id="tools-aside" className="font-semibold">Free tools</h2>
            <ul className="space-y-2">
              {[
                ["/situational-judgement", "Situational judgement tests"],
                ["/numerical-reasoning", "Numerical reasoning tests"],
                ["/interview", "Video interview practice"],
                ["/cv", "CV builder and check"],
                ["/cover-letter", "Cover letter builder"],
                ["/course", "The full course"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-brand hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </section></CardContent></Card>
      </aside>
      </div>

      {more.length > 0 && (
        <section aria-labelledby="more-guides" className="space-y-4">
          <h2 id="more-guides" className="text-xl font-semibold tracking-tight">
            More lessons
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((g) => (
              <GuideCard key={g.slug} guide={g} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
