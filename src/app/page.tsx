import {
  ArrowRightIcon,
  GitPullRequestIcon,
  GraduationCapIcon,
  HeartHandshakeIcon,
  LayersIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "lucide-react";
import Link from "next/link";

import { CourseProgress } from "@/components/course/progress";
import { ClosingSoon } from "@/components/roles/closing-soon";
import { CompanyLogo } from "@/components/roles/company-logo";
import { RoleCard } from "@/components/roles/role-card";
import { SectorIcon } from "@/components/roles/sector-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COURSE_SLUGS, MODULES } from "@/lib/course";
import { getEmployers, getRecentRoles, getRoles, getUniversities, toSummary } from "@/lib/roles";
import { employerPath, universityPath } from "@/lib/slug";
import { SECTORS } from "@/lib/taxonomy";
import { TOOLS } from "@/lib/tools";

// Quick links under the search box, to every main part of the site.
const QUICK_LINKS = [
  { href: "/roles", label: "All roles" },
  { href: "/course", label: "Free course" },
  { href: "/tests", label: "Practice tests" },
  { href: "/cv", label: "CV builder" },
  { href: "/interview", label: "Interview practice" },
  { href: "/employers", label: "Employer fact files" },
  { href: "/saved", label: "Track applications" },
];

const PROMISES = [
  {
    icon: ShieldCheckIcon,
    title: "Free for students, forever",
    body: "No paywall, no premium tier, no sign-up. We never sell your data.",
  },
  {
    icon: LayersIcon,
    title: "Everything in one place",
    body: "Every Level 6 and 7 degree apprenticeship in the UK, with salaries, deadlines and entry requirements.",
  },
  {
    icon: GitPullRequestIcon,
    title: "Open data, checked by people",
    body: "Every listing links to its official source and shows when it was last verified.",
  },
];

export default function HomePage() {
  const roles = getRoles();
  // Send the browser only the next 50 deadlines as of this build; it then picks
  // the ones still open today. Keeps the home page small as listings grow.
  const buildDay = new Date().toISOString().slice(0, 10);
  const upcoming = roles
    .filter((o) => o.closes && o.closes >= buildDay)
    .sort((a, b) => a.closes!.localeCompare(b.closes!))
    .slice(0, 50)
    .map(toSummary);
  const recent = getRecentRoles()
    .filter((o) => !o.closes || o.closes >= buildDay)
    .slice(0, 3)
    .map(toSummary);
  const employers = getEmployers().slice(0, 6);
  const universities = getUniversities().slice(0, 6);
  // Sectors with listings, biggest first.
  const sectors = SECTORS.map((name) => ({
    name,
    count: roles.filter((o) => o.sectors.includes(name)).length,
  }))
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-16">
      <section className="mx-auto max-w-3xl space-y-8 pt-8 text-center md:pt-16">
        <div className="space-y-5">
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-[13px] text-muted-foreground transition-colors hover:border-foreground/15 hover:text-foreground"
          >
            <HeartHandshakeIcon className="size-3.5 text-primary" aria-hidden />
            Open source &amp; free
            <ArrowRightIcon className="size-3.5" aria-hidden />
          </Link>
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            The most complete and reliable degree apprenticeship site
          </h1>
        </div>

        <div className="space-y-4">
          <form action="/roles" role="search" className="relative mx-auto max-w-2xl">
            <SearchIcon
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground sm:left-5"
              aria-hidden
            />
            <Input
              name="q"
              type="search"
              placeholder="Role, company or city"
              aria-label="Search roles"
              className="h-14 rounded-2xl bg-card pr-16 pl-12 text-base shadow-lg shadow-black/20 sm:h-16 sm:pr-32 sm:pl-14 sm:text-lg md:text-lg"
            />
            {/* On phones the button shrinks to an icon so the placeholder has room. */}
            <Button
              type="submit"
              size="lg"
              aria-label="Search"
              className="absolute top-1/2 right-2 size-10 -translate-y-1/2 px-0 sm:right-3 sm:w-auto sm:px-5"
            >
              <ArrowRightIcon className="sm:hidden" aria-hidden />
              <span className="hidden sm:inline">Search</span>
            </Button>
          </form>
          <nav aria-label="Quick links" className="flex flex-wrap justify-center gap-2">
            {QUICK_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full border bg-card px-3 py-1 text-[13px] text-muted-foreground transition-colors hover:border-foreground/15 hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section aria-labelledby="sectors" className="space-y-4">
        <h2 id="sectors" className="text-xl font-semibold tracking-tight">
          Browse by sector
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
          {sectors.map((s) => (
            <Link
              key={s.name}
              href={`/roles?sector=${encodeURIComponent(s.name)}`}
              className="group flex min-w-0 items-center gap-2.5 rounded-xl border bg-card px-3 py-3 transition-colors hover:border-foreground/15 hover:bg-muted/40 sm:gap-3 sm:px-4 sm:py-3.5"
            >
              <span className="hidden size-8 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground transition-colors group-hover:text-primary min-[400px]:flex">
                <SectorIcon sector={s.name} className="size-4" />
              </span>
              <span className="min-w-0 flex-1 text-sm leading-tight font-medium transition-colors group-hover:text-primary sm:text-base">
                {s.name}
              </span>
              <span className="text-sm text-muted-foreground tabular-nums">{s.count}</span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="closing" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 id="closing" className="text-xl font-semibold tracking-tight">
            Closing soon
          </h2>
          <Link
            href="/roles"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            View all <ArrowRightIcon className="size-4" />
          </Link>
        </div>
        <ClosingSoon roles={upcoming} />
      </section>

      <section aria-labelledby="tools" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 id="tools" className="text-xl font-semibold tracking-tight">
              Get ready to apply
            </h2>
            <p className="text-sm text-muted-foreground">Free tools for every stage, with no account. Your work stays in your browser.</p>
          </div>
          <Link href="/tools" className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            All tools <ArrowRightIcon className="size-4" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map(({ href, title, description, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-foreground/15 hover:bg-muted/40"
            >
              <span className="flex size-9 items-center justify-center rounded-lg border bg-muted/50 text-primary">
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <span className="space-y-1">
                <span className="block font-semibold tracking-tight transition-colors group-hover:text-primary">{title}</span>
                <span className="block text-sm text-muted-foreground">{description}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {recent.length > 0 && (
        <section aria-labelledby="recent" className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <h2 id="recent" className="text-xl font-semibold tracking-tight">
              Recently added
            </h2>
            <Link
              href="/recent"
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              See what&apos;s new <ArrowRightIcon className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recent.map((o) => (
              <RoleCard key={o.id} role={o} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="course" className="space-y-4 rounded-2xl border bg-card p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <h2 id="course" className="text-xl font-semibold tracking-tight">
              The free course
            </h2>
            <p className="text-sm text-muted-foreground">
              {COURSE_SLUGS.length} short lessons in {MODULES.length} modules, from choosing a route to your assessment centre.
            </p>
          </div>
          <div className="flex items-center gap-4 md:w-80">
            <div className="flex-1">
              <CourseProgress total={COURSE_SLUGS} />
            </div>
          </div>
        </div>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {MODULES.map((m) => (
            <li key={m.id}>
              <Link
                href={`/course/${m.lessons[0].slug}`}
                className="group flex h-full flex-col gap-2 rounded-xl border bg-background/40 p-4 transition-colors hover:border-foreground/15 hover:bg-muted/40"
              >
                <span className="font-medium leading-snug transition-colors group-hover:text-primary">{m.title}</span>
                <span className="text-sm text-muted-foreground">{m.summary}</span>
                <span className="mt-auto text-xs text-muted-foreground">
                  {m.lessons.length} {m.lessons.length === 1 ? "lesson" : "lessons"}
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <Button nativeButton={false} render={<Link href="/course" />}>
          Start the course <ArrowRightIcon />
        </Button>
      </section>

      <section aria-labelledby="browse-more" className="space-y-4">
        <h2 id="browse-more" className="sr-only">Browse by employer or university</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          {(
            [
              { title: "Top employers", href: "/employers", all: "All employers", items: employers, kind: "employer", note: "Each has an interview fact file: what they do, recent news and questions to expect." },
              { title: "Top universities", href: "/universities", all: "All universities", items: universities, kind: "university", note: "Where you’d study, and every role that trains with them." },
            ] as const
          ).map((col) => (
            <div key={col.href} className="space-y-3">
              <div className="flex items-end justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-semibold tracking-tight">{col.title}</h3>
                  <p className="text-sm text-muted-foreground">{col.note}</p>
                </div>
                <Link href={col.href} className="flex shrink-0 items-center gap-1 text-sm whitespace-nowrap text-muted-foreground hover:text-foreground">
                  {col.all} <ArrowRightIcon className="size-4" />
                </Link>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {col.items.map((g) => (
                  <Link
                    key={g.slug}
                    href={col.kind === "employer" ? employerPath(g.name) : universityPath(g.name)}
                    className="group flex min-w-0 items-center gap-3 rounded-xl border bg-card px-3 py-2.5 transition-colors hover:border-foreground/15 hover:bg-muted/40"
                  >
                    {col.kind === "employer" ? (
                      <CompanyLogo src={g.logoUrl} name={g.name} size="sm" />
                    ) : (
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground transition-colors group-hover:text-primary">
                        <GraduationCapIcon className="size-4" aria-hidden />
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate text-sm font-medium transition-colors group-hover:text-primary">
                      {g.name}
                    </span>
                    <span className="text-sm text-muted-foreground tabular-nums">{g.roles.length}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 rounded-xl border bg-card p-6 md:grid-cols-3 md:p-10">
        {PROMISES.map(({ icon: Icon, title, body }) => (
          <div key={title} className="space-y-2">
            <Icon className="size-5 text-primary" aria-hidden />
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground">{body}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-2xl space-y-4 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">
          Know a role we&apos;re missing?
        </h2>
        <p className="text-muted-foreground">
          Anyone can add or correct a listing, with no coding needed.
          That&apos;s how the directory stays complete and accurate.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button nativeButton={false} render={<Link href="/about#contribute" />}>
            Add a role
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/roles" />}
          >
            Browse roles
          </Button>
        </div>
      </section>
    </div>
  );
}
