import {
  ArrowRightIcon,
  HeartHandshakeIcon,
  SearchIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/site/link";

import { BrowseLinks } from "@/components/roles/browse-links";
import { ClosingSoon } from "@/components/roles/closing-soon";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ToolsGrid } from "@/components/site/tools-grid";
import { Card } from "@/components/ui/card";
import { site } from "@/config/site";
import { getOpenRoles, serverToday, toSummary } from "@/lib/roles";

// Page-level `alternates` replaces the layout's, so the RSS link is repeated here.
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [{ url: "/feed.xml", title: `New roles on ${site.name}` }],
      "text/markdown": "/index.md",
    },
  },
};

export default function HomePage() {
  const open = getOpenRoles();
  const employers = new Set(open.map((o) => o.company));
  const today = serverToday();
  // Only the next deadlines are sent to the browser, with spares for days the site isn't rebuilt.
  const closingSoon = open
    .filter((o) => o.closes && (!o.opens || o.opens <= today))
    .sort((a, b) => a.closes!.localeCompare(b.closes!))
    .slice(0, 60)
    .map(toSummary);
  const salaries = open
    .map((o) => o.salary)
    .filter((n): n is number => n !== null)
    .sort((a, b) => a - b);
  const medianSalary = salaries.length
    ? salaries[Math.floor(salaries.length / 2)]
    : null;
  const stats = [
    { value: open.length, label: "open roles" },
    { value: employers.size, label: "employers" },
    ...(medianSalary
      ? [{ value: `£${Math.round(medianSalary / 1000)}k`, label: "typical salary" }]
      : []),
  ];

  // Tells search engines the site's name and that it has its own search (the sitelinks search box).
  const jsonLd = JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: site.name,
      url: site.url,
      description: site.description,
      inLanguage: "en-GB",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${site.url}/roles?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: site.name,
      url: site.url,
      logo: `${site.url}/apple-icon.png`,
      sameAs: [site.repoUrl],
    },
  ]).replace(/</g, "\\u003c");

  return (
    <div className="flex flex-col gap-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 pt-8 text-center md:pt-16">
        <div className="flex flex-col items-center gap-5">
          <a
            href={site.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-[13px] text-muted-foreground transition-colors hover:border-foreground/15 hover:text-foreground"
          >
            <HeartHandshakeIcon className="size-3.5 text-brand" aria-hidden />
            Free, open source, no sign-up
            <ArrowRightIcon className="size-3.5" aria-hidden />
          </a>
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            Find your <span className="text-brand">degree apprenticeship</span>
          </h1>
          <p className="max-w-xl text-lg text-balance text-muted-foreground">
            {open.length} open Level 6 and 7 roles across the UK, with
            salaries, closing dates and entry requirements in one place.
            Then the tools to land one.
          </p>
        </div>

        <form action="/roles" role="search" className="w-full max-w-2xl">
          <InputGroup className="h-14 rounded-full bg-card shadow-xl shadow-black/30 sm:h-16">
            <InputGroupAddon className="pl-5">
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              name="q"
              type="search"
              placeholder="Role, company or city"
              aria-label="Search roles"
              className="text-base sm:text-lg"
            />
            <InputGroupAddon align="inline-end" className="pr-2">
              {/* On phones the button shrinks to an icon so the placeholder has room. */}
              <InputGroupButton type="submit" variant="default" size="sm" aria-label="Search" className="h-10 rounded-full px-3 sm:px-5">
                <ArrowRightIcon className="sm:hidden" aria-hidden />
                <span className="hidden sm:inline">Search</span>
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>


        <Card className="gap-0 py-0 w-full max-w-xl"><dl className="grid grid-cols-3 divide-x py-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-0.5">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-2xl font-semibold tracking-tight tabular-nums md:text-3xl">
                {s.value}
              </dd>
              <dd className="text-sm text-muted-foreground" aria-hidden>
                {s.label}
              </dd>
            </div>
          ))}
        </dl></Card>
      </section>

      <section aria-labelledby="closing-title" className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="closing-title" className="text-2xl font-semibold tracking-tight">
              Closing soon
            </h2>
            <p className="text-sm text-muted-foreground">Don&apos;t miss these deadlines.</p>
          </div>
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/roles" />}>
            All {open.length} roles
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
        <ClosingSoon roles={closingSoon} buildDay={today} limit={6} />
      </section>

      <section id="tools" aria-labelledby="tools-title" className="flex scroll-mt-20 flex-col gap-8">
        <div className="flex flex-col gap-1">
          <h2 id="tools-title" className="text-2xl font-semibold tracking-tight">
            Free tools, start to finish
          </h2>
          <p className="text-sm text-muted-foreground">
            From finding a role to passing the assessment centre.
          </p>
        </div>
        <ToolsGrid />
      </section>

      <BrowseLinks />
    </div>
  );
}
