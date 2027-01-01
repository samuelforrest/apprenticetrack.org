import { ChevronDownIcon } from "lucide-react";
import type { Metadata } from "next";

import { AssistantLogo } from "@/components/ai/logos";
import { ClosingSoon } from "@/components/roles/closing-soon";
import Link from "@/components/site/link";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { ASSISTANTS } from "@/lib/connect";
import { getLandingPages } from "@/lib/landing";
import { hasCoordinates } from "@/lib/places";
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

/** What to do once you've found a role, in the order people meet it. */
const NEXT_STEPS = [
  { href: "/course/what-is-a-degree-apprenticeship", title: "Learn how it works", text: "What a degree apprenticeship is, when to apply and how it compares with uni." },
  { href: "/cv", title: "Build your CV", text: "Write it here, get it scored out of 100 and fix what's missing." },
  { href: "/course/online-assessments", title: "Practise the tests", text: "Numerical, verbal, logical and situational tests like the ones employers use." },
  { href: "/interview", title: "Rehearse the interview", text: "Answer timed questions on camera, then watch yourself back." },
];

export default function HomePage() {
  const open = getOpenRoles();
  const today = serverToday();
  const employers = new Set(open.map((o) => o.company)).size;
  const sectors = getLandingPages()
    .filter((p) => p.kind === "sector")
    .sort((a, b) => b.roles.length - a.roles.length)
    .slice(0, 5);
  const towns = [...new Set(open.flatMap((o) => o.locations))].filter(hasCoordinates).sort((a, b) => a.localeCompare(b));

  // One role per employer, with a few days left to apply. Spares cover days the site isn't rebuilt.
  const seen = new Set<string>();
  const from = new Date(Date.parse(today) + 3 * 86_400_000).toISOString().slice(0, 10);
  const closingSoon = open
    .filter((o) => o.closes && o.closes >= from && (!o.opens || o.opens <= today))
    .sort((a, b) => a.closes!.localeCompare(b.closes!))
    .filter((o) => !seen.has(o.company) && seen.add(o.company))
    .slice(0, 24)
    .map(toSummary);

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
    <div className="flex flex-col gap-20 md:gap-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 pt-8 text-center in-data-[site=normal]:min-h-[65svh] in-data-[site=normal]:justify-center in-data-[site=normal]:pt-0 md:pt-20">
        <div className="flex flex-col items-center gap-5">
          <a
            href={site.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="normal-only rounded-full border bg-card px-3.5 py-1.5 text-sm text-muted-foreground transition-colors outline-none hover:border-foreground/30 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Free and open source
          </a>
          <h1 data-home className="text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            Find your <span className="text-brand">degree apprenticeship</span>
          </h1>
          <p className="full-only mx-auto max-w-xl text-base text-pretty text-muted-foreground md:text-lg">
            {open.length} open roles at {employers} employers, with salaries, deadlines and honest advice. Free, with no
            sign-up.
          </p>
        </div>

        {/* A plain form, so it works before any JavaScript loads. The names match the filters on /roles. */}
        <form
          action="/roles"
          role="search"
          className="flex w-full flex-col gap-2 rounded-[1.75rem] border border-input bg-card p-2 transition-colors focus-within:border-brand in-data-[site=normal]:flex-row in-data-[site=normal]:rounded-full sm:flex-row sm:items-center sm:rounded-full"
        >
          <input
            name="q"
            type="search"
            placeholder="Subject, job or employer"
            aria-label="Subject, job or employer"
            className="h-12 w-full min-w-0 shrink-0 rounded-full bg-transparent px-4 text-base in-data-[site=normal]:w-auto in-data-[site=normal]:flex-1 in-data-[site=normal]:shrink outline-none placeholder:text-muted-foreground focus-visible:bg-input/40 sm:w-auto sm:flex-1 sm:shrink"
          />
          <div className="full-only relative border-t pt-2 sm:w-52 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-2">
            <select
              name="location"
              aria-label="Near"
              defaultValue="all"
              className="h-12 w-full cursor-pointer appearance-none truncate rounded-full bg-transparent pr-10 pl-4 text-base outline-none focus-visible:bg-input/40"
            >
              <option value="all">Anywhere</option>
              {towns.map((town) => (
                <option key={town} value={town}>
                  Near {town}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          </div>
          {/* Miles around the town. Ignored when no town is chosen. */}
          <input type="hidden" name="within" value="30" />
          <Button type="submit" className="h-12 rounded-full px-6 text-base">
            Search
          </Button>
        </form>

        <ul className="normal-only flex flex-wrap justify-center gap-2.5">
          {ASSISTANTS.filter(({ id }) => id === "claude" || id === "chatgpt").map(({ id, name, logo, href }) => {
            const button = "flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium transition-colors outline-none hover:border-brand focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/30";
            const content = (
              <>
                <AssistantLogo name={logo} className="size-4" />
                Add to {name}
              </>
            );
            return (
              <li key={id}>
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={button}>
                    {content}
                  </a>
                ) : (
                  <Link href={`/ai#${id}`} className={button}>
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        <nav aria-label="Popular sectors" className="full-only flex flex-wrap justify-center gap-2 text-sm">
          {sectors.map((p) => (
            <Link
              key={p.slug}
              href={`/degree-apprenticeships/${p.slug}`}
              className="rounded-full border px-3.5 py-1.5 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              {p.name}
            </Link>
          ))}
        </nav>
      </section>

      <section aria-labelledby="closing-title" className="full-only flex flex-col gap-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="closing-title" className="text-2xl font-semibold tracking-tight">
            Closing soon
          </h2>
          <Link href="/roles" className="text-sm underline underline-offset-4 hover:text-brand">
            All {open.length} roles
          </Link>
        </div>
        {/* Three on phones, where they stack. */}
        <div className="max-md:[&>div>*:nth-child(n+4)]:hidden">
          <ClosingSoon roles={closingSoon} buildDay={today} limit={6} />
        </div>
      </section>

      <section aria-labelledby="next-title" className="full-only flex flex-col gap-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="next-title" className="text-2xl font-semibold tracking-tight">
            Then get the offer
          </h2>
          <Link href="/tools" className="text-sm underline underline-offset-4 hover:text-brand">
            All free tools
          </Link>
        </div>
        <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {NEXT_STEPS.map(({ href, title, text }) => (
            <li key={href}>
              <Link href={href} className="group flex h-full flex-col gap-1.5 border-t py-5 transition-colors hover:border-brand">
                <span className="text-lg font-semibold tracking-tight group-hover:text-brand">{title}</span>
                <span className="text-sm text-pretty text-muted-foreground">{text}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="ai-title" className="full-only flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h2 id="ai-title" className="text-2xl font-semibold tracking-tight">
            Or ask your own AI
          </h2>
          <p className="max-w-xl text-pretty text-muted-foreground">
            Connect the listings and advice to an assistant you already use, then ask it things like &ldquo;law near Leeds
            paying over £22,000&rdquo;.
          </p>
        </div>
        <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6 md:gap-3">
          {ASSISTANTS.map(({ id, name, logo, href }) => {
            const tile = "flex h-full flex-col items-center justify-center gap-3 rounded-3xl border bg-card px-2 py-5 text-center text-sm font-medium transition-colors outline-none hover:border-brand focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/30";
            const content = (
              <>
                <AssistantLogo name={logo} className="size-7" />
                <span>
                  <span className="sr-only">Add to </span>
                  {name}
                </span>
              </>
            );
            return (
              <li key={id}>
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={tile}>
                    {content}
                  </a>
                ) : (
                  <Link href={`/ai#${id}`} className={tile}>
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
