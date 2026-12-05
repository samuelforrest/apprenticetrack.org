import { BadgeCheckIcon, CodeIcon, HeartHandshakeIcon, ShieldCheckIcon, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Markdown } from "@/components/markdown";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { githubNewIssueUrl, site } from "@/config/site";
import { getEmployers, getRoles, getUniversities } from "@/lib/roles";

export const metadata: Metadata = {
  title: "About",
  description: `Why ${site.name} exists, how it stays accurate, how it pays for itself and how to add or fix a listing.`,
  alternates: { canonical: "/about" },
};

const PROMISES: { icon: LucideIcon; title: string; body: React.ReactNode }[] = [
  {
    icon: HeartHandshakeIcon,
    title: "Free for students, forever",
    body: <>Browsing and searching will never sit behind a paywall or a &ldquo;premium&rdquo; tier.</>,
  },
  {
    icon: ShieldCheckIcon,
    title: "No accounts, no cookies",
    body: (
      <>
        You don&apos;t need to sign up to use anything. We count visits with cookieless, anonymous analytics (Vercel Web
        Analytics), and we never sell or share data with employers or advertisers.
      </>
    ),
  },
  {
    icon: BadgeCheckIcon,
    title: "Honest listings",
    body: (
      <>
        Every listing links to the employer&apos;s official page and shows when it was last checked. Paid promotion, if we
        ever offer it, will always be clearly labelled and never changes the order of results.
      </>
    ),
  },
  {
    icon: CodeIcon,
    title: "Open source",
    body: (
      <>
        The code and listings are public on{" "}
        <a href={site.repoUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          GitHub
        </a>{" "}
        under the AGPL-3.0 licence, and every listing downloads as{" "}
        <a href="/roles.json" className="text-primary hover:underline">JSON</a> or{" "}
        <a href="/roles.csv" className="text-primary hover:underline">CSV</a>. If we ever let you down, take the data and build
        something better.
      </>
    ),
  },
];

const waysToContribute = `
### The quick way: suggest a listing

Fill in a short form on GitHub with the role's name, the employer and a link to its official page. A maintainer adds it for you. You'll need a free GitHub account.

### The direct way: edit the file yourself

Every listing is one text file in [\`content/roles\`](${site.repoUrl}/tree/main/content/roles):

1. On any listing, choose **Edit this listing**. To add one, copy an existing file and name it like \`acme-software-engineer-leeds-2027.md\`.
2. Fill in the details **from the employer's official page only**, and set \`source_url\` to that page.
3. Set \`last_verified\` to today's date.
4. Choose **Propose changes** and open a pull request. Automatic checks catch format mistakes, and a maintainer reviews it.
`;

const rules = `
- Only real, currently or recently advertised UK apprenticeships, taken from the employer's own site.
- No recruitment agencies or paid-placement schemes that charge applicants.
- Copy facts, not marketing: keep descriptions short and in your own words.

The full guide, including every field, is in [CONTRIBUTING.md](${site.repoUrl}/blob/main/CONTRIBUTING.md).
`;

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-xl font-semibold tracking-tight">
      {children}
    </h2>
  );
}

export default function AboutPage() {
  const stats = [
    { value: getRoles().length, label: "degree apprenticeships listed" },
    { value: getEmployers().length, label: "employers" },
    { value: getUniversities().length, label: "universities and providers" },
    { value: "£0", label: "for students, with no sign-up" },
  ];

  return (
    <PageShell className="space-y-14">
      <PageHeader
        title={`About ${site.name}`}
        description="Why the site exists, how listings stay accurate, and how you can help."
      />

      {/* Why it exists: the mission beside the numbers behind it. */}
      <section aria-labelledby="why" className="grid gap-8 rounded-2xl border bg-card p-6 md:p-8 lg:grid-cols-2 lg:items-center">
        <div className="space-y-3">
          <SectionHeading id="why">Why it exists</SectionHeading>
          <p className="text-lg leading-relaxed text-foreground/90">
            Finding a degree apprenticeship shouldn&apos;t mean checking twenty careers sites, creating ten accounts and wading
            through sponsored listings. <strong className="text-foreground">{site.name}</strong> puts every UK degree
            apprenticeship (Level 6 and 7: a full degree, a salary and no tuition fees) in one searchable place, with free
            tools to help you apply.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col rounded-xl border bg-background/40 p-4">
              <dt className="order-2 mt-1 text-sm text-muted-foreground">{s.label}</dt>
              <dd className="order-1 text-3xl font-semibold tracking-tight tabular-nums text-primary">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="promises" className="space-y-5">
        <SectionHeading id="promises">Our promises</SectionHeading>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map(({ icon: Icon, title, body }) => (
            <li key={title} className="space-y-3 rounded-xl border bg-card p-5">
              <span className="flex size-9 items-center justify-center rounded-lg border bg-muted/50 text-primary">
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how" className="space-y-5">
        <SectionHeading id="how">How it works</SectionHeading>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border bg-card p-5 md:p-6">
            <h3 className="font-semibold">How listings stay accurate</h3>
            <p className="text-[15px] leading-relaxed text-foreground/90">
              Listings are plain text files that anyone can add to or correct. Every change is checked automatically and
              reviewed by a maintainer before it goes live, the same way open-source software is built. Each one shows when
              it was last checked against the employer&apos;s own page.
            </p>
          </div>
          <div className="space-y-2 rounded-xl border bg-card p-5 md:p-6">
            <h3 className="font-semibold">How it pays for itself</h3>
            <p className="text-[15px] leading-relaxed text-foreground/90">
              Running the site costs little, because the directory is pre-built static pages. To cover hosting, we&apos;ll set
              up a simple <strong className="text-foreground">donation page</strong>. Donating will always be optional:
              everything stays free, and students&apos; access and data will never be part of the deal.
            </p>
          </div>
        </div>
      </section>

      <section id="contribute" aria-labelledby="contribute-heading" className="scroll-mt-20 rounded-2xl border bg-card p-6 md:p-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4">
            <SectionHeading id="contribute-heading">Add or fix a listing</SectionHeading>
            <p className="text-[15px] leading-relaxed text-foreground/90">
              {site.name} is only as good as its listings. Spotted a missing role or an out-of-date deadline? You can fix it
              in a couple of minutes, with no coding needed.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button nativeButton={false} render={<a href={githubNewIssueUrl("add-role.yml")} target="_blank" rel="noopener noreferrer" />}>
                Suggest a role
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<a href={githubNewIssueUrl("report-problem.yml")} target="_blank" rel="noopener noreferrer" />}
              >
                Report a problem
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Know an employer&apos;s hiring process? Add a{" "}
              <Link href="/employers" className="text-primary hover:underline">
                hiring guide or fact file
              </Link>{" "}
              to their page.
            </p>
          </div>
          <Markdown className="text-sm [&_h3]:mt-0 [&_h3]:text-base [&_h3+p]:mt-2 [&_h3:not(:first-child)]:mt-6">{waysToContribute}</Markdown>
          <div className="space-y-3">
            <h3 className="text-base font-semibold">Rules for listings</h3>
            <Markdown className="text-sm">{rules}</Markdown>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
