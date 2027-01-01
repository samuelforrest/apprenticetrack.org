import type { Metadata } from "next";
import { Suspense } from "react";

import { AssistantLogo } from "@/components/ai/logos";
import { Directory, DirectoryFallback } from "@/components/roles/directory";
import Link from "@/components/site/link";
import { site } from "@/config/site";
import { ASSISTANTS } from "@/lib/connect";
import { getRoles, serverToday, toSummary } from "@/lib/roles";

// Page-level `alternates` replaces the layout's, so the RSS link is repeated here.
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [
        { url: "/feed.xml", title: `New roles on ${site.name}` },
      ],
      "text/markdown": "/index.md",
    },
  },
};

export default function HomePage() {
  const summaries = getRoles().map(toSummary);
  const buildDay = serverToday();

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
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${site.url}/?q={search_term_string}`,
        },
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

  const pill =
    "flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium transition-colors outline-none hover:border-brand focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/30";
  const assistants = (
    <ul className="flex flex-wrap justify-center gap-2.5">
      {ASSISTANTS.map(({ id, name, logo, href }) => {
        const content = (
          <>
            <AssistantLogo name={logo} className="size-4" />
            Add to {name}
          </>
        );
        return (
          <li key={id}>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={pill}
              >
                {content}
              </a>
            ) : (
              <Link href={`/ai#${id}`} className={pill}>
                {content}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />

      <section className="mx-auto flex w-full max-w-3xl flex-col items-center pt-10 pb-8 text-center md:pt-20">
        <div className="flex flex-col items-center gap-5">
          <a
            href={site.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border bg-card px-3.5 py-1.5 text-sm text-muted-foreground transition-colors outline-none hover:border-foreground/30 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Free, open source & 2000 users
          </a>
          <h1
            data-home
            className="text-4xl font-semibold tracking-tight text-balance md:text-6xl"
          >
            Find your <span className="text-brand">degree apprenticeship</span>
          </h1>
        </div>
      </section>

      {/* useSearchParams needs a Suspense boundary so the page can pre-render. */}
      <Suspense
        fallback={
          <DirectoryFallback roles={summaries} buildDay={buildDay}>
            {assistants}
          </DirectoryFallback>
        }
      >
        <Directory roles={summaries} buildDay={buildDay}>
          {assistants}
        </Directory>
      </Suspense>
    </>
  );
}
