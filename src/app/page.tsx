import {
  ArrowRightIcon,
  HeartHandshakeIcon,
  SearchIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ClosingSoon } from "@/components/roles/closing-soon";
import { ToolCard } from "@/components/tools/tool-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { site } from "@/config/site";
import {
  getEmployers,
  getRoles,
  getUniversities,
  toSummary,
} from "@/lib/roles";
import { ALL_TOOLS } from "@/lib/tools";

// Page-level `alternates` replaces the layout's, so the RSS link is repeated here.
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [{ url: "/feed.xml", title: `New roles on ${site.name}` }],
    },
  },
};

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
  const open = roles.filter((o) => !o.closes || o.closes >= buildDay);
  const employers = getEmployers();
  const salaries = open
    .map((o) => o.salary)
    .filter((n): n is number => n !== null)
    .sort((a, b) => a - b);
  const medianSalary = salaries.length
    ? salaries[Math.floor(salaries.length / 2)]
    : null;
  const stats = [
    { value: open.length, label: "open roles" },
    { value: employers.length, label: "employers" },
    { value: getUniversities().length, label: "universities" },
    ...(medianSalary
      ? [{ value: `£${Math.round(medianSalary / 1000)}k`, label: "typical salary" }]
      : []),
  ];

  return (
    <div className="space-y-16">
      <section className="mx-auto max-w-3xl space-y-8 pt-8 text-center md:pt-16">
        <div className="space-y-5">
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-[13px] text-muted-foreground transition-colors hover:border-foreground/15 hover:text-foreground"
          >
            <HeartHandshakeIcon className="size-3.5 text-primary" aria-hidden />
            Free, open source, no sign-up
            <ArrowRightIcon className="size-3.5" aria-hidden />
          </Link>
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            Free degree apprenticeship platform
          </h1>
          <p className="mx-auto max-w-xl text-lg text-balance text-muted-foreground">
            Every Level 6 and 7 degree apprenticeship in the UK, with
            salaries, closing dates and entry requirements in one place.
          </p>
        </div>

        <div className="space-y-4">
          <form
            action="/roles"
            role="search"
            className="relative mx-auto max-w-2xl"
          >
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
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
            <Link
              href="/roles"
              className="flex items-center gap-1 font-medium text-primary hover:underline"
            >
              Browse all {open.length} roles
              <ArrowRightIcon className="size-4" aria-hidden />
            </Link>
          </div>
        </div>

        <dl className="mx-auto grid max-w-2xl grid-cols-2 gap-y-4 pt-2 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="space-y-0.5">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-2xl font-semibold tracking-tight tabular-nums">
                {s.value}
              </dd>
              <dd className="text-sm text-muted-foreground" aria-hidden>
                {s.label}
              </dd>
            </div>
          ))}
        </dl>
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

      <section id="tools" aria-labelledby="tools-title" className="scroll-mt-16 space-y-4">
        <h2 id="tools-title" className="text-xl font-semibold tracking-tight">
          Free tools
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_TOOLS.map((tool) => (
            <ToolCard key={tool.href} {...tool} />
          ))}
        </div>
      </section>

    </div>
  );
}
