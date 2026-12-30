import { ArrowRightIcon, ExternalLinkIcon, FlagIcon, MailIcon, MessageCircleIcon, PencilIcon, VideoIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/site/link";
import { notFound } from "next/navigation";

import { Markdown } from "@/components/markdown";
import { AddToCalendar } from "@/components/roles/add-to-calendar";
import { CompanyLogo } from "@/components/roles/company-logo";
import { DeadlineBadge } from "@/components/roles/deadline-badge";
import { RoleCard } from "@/components/roles/role-card";
import { SaveButton } from "@/components/roles/save-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { githubEditUrl, githubNewIssueUrl, site } from "@/config/site";
import { formatDate, formatSalary } from "@/lib/format";
import { getRoles, getRole, toSummary } from "@/lib/roles";
import { standardForRole } from "@/lib/standards";
import type { Role } from "@/lib/types";

// Anything not pre-rendered is a real 404, not a soft one.
export const dynamicParams = false;

export function generateStaticParams() {
  return getRoles().map((o) => ({ id: o.id }));
}

export async function generateMetadata({ params }: PageProps<"/roles/[id]">): Promise<Metadata> {
  const o = getRole((await params).id);
  if (!o) return {};
  const bits = [
    o.salary !== null ? formatSalary(o.salary, o.salaryMax) : null,
    o.locations.length ? o.locations.slice(0, 3).join(", ") : null,
    o.closes ? `closes ${formatDate(o.closes)}` : null,
  ].filter(Boolean);
  // Some employers list the same role in several cities: add the city so each page's title is unique.
  const sameTitle = getRoles().filter((r) => r.company === o.company && r.title === o.title).length > 1;
  const place = sameTitle && o.locations.length ? `, ${o.locations[0]}` : "";
  return {
    title: `${o.title} at ${o.company}${place}`,
    description: `${o.title}: Level ${o.level} degree apprenticeship at ${o.company}${bits.length ? `: ${bits.join(" · ")}` : ""}. Free on ${site.name}.`,
    alternates: { canonical: `/roles/${o.id}`, types: { "text/markdown": `/roles/${o.id}.md` } },
  };
}

// schema.org JobPosting, only emitted when we have enough for it to be valid.
function jobPostingJsonLd(o: Role) {
  const datePosted = o.opens ?? o.lastVerified;
  if (!o.description || !datePosted || o.locations.length === 0) return null;
  const json = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: o.title,
    description: o.description,
    datePosted,
    ...(o.closes && { validThrough: `${o.closes}T23:59:59Z` }),
    employmentType: "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: o.company, ...(o.companyWebsite && { sameAs: o.companyWebsite }) },
    jobLocation: o.locations.map((l) => ({
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: l, addressCountry: "GB" },
    })),
    ...(o.salary !== null && {
      baseSalary: {
        "@type": "MonetaryAmount",
        currency: "GBP",
        value: { "@type": "QuantitativeValue", minValue: o.salary, maxValue: o.salaryMax ?? o.salary, unitText: "YEAR" },
      },
    }),
    directApply: false,
  };
  // Escape "<" so a description can never close the script tag.
  return JSON.stringify(json).replace(/</g, "\\u003c");
}

function Fact({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2 space-y-0.5 sm:col-span-1" : "min-w-0 space-y-0.5"}>
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

const WORK_PATTERN = { "on-site": "On-site", hybrid: "Hybrid", remote: "Remote" } as const;

export default async function RolePage({ params }: PageProps<"/roles/[id]">) {
  const o = getRole((await params).id);
  if (!o) notFound();

  const jsonLd = jobPostingJsonLd(o);
  const course = standardForRole(o);
  // Mirrors the visible breadcrumb, so search results can show "Roles › Level 6" instead of the raw URL.
  const breadcrumbLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Roles", item: `${site.url}/roles` },
      { "@type": "ListItem", position: 2, name: `Level ${o.level}`, item: `${site.url}/roles?level=${o.level}` },
      { "@type": "ListItem", position: 3, name: o.title },
    ],
  }).replace(/</g, "\\u003c");
  const moreFromCompany = getRoles()
    .filter((x) => x.company === o.company && x.id !== o.id)
    .slice(0, 3)
    .map(toSummary);

  return (
    <div className="space-y-10">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbLd }} />

      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground [&_a]:-my-2 [&_a]:inline-block [&_a]:py-2">
        <Link href="/roles" className="hover:text-foreground">Roles</Link>
        {" / "}
        <Link href={`/roles?level=${o.level}`} className="hover:text-foreground">Level {o.level}</Link>
      </nav>

      <header className="flex flex-col gap-5 md:flex-row md:items-start">
        <CompanyLogo src={o.logoUrl} name={o.company} size="lg" />
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">{o.title}</h1>
          <p className="text-muted-foreground">
            {o.company}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary">Level {o.level}</Badge>
            {o.sectors.map((s) => (
              <Badge key={s} variant="outline">{s}</Badge>
            ))}
            <DeadlineBadge opens={o.opens} closes={o.closes} rolling={o.rolling} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* On phones, Save and Apply live in the bar pinned to the bottom of the screen instead. */}
          <SaveButton id={o.id} title={`${o.title} at ${o.company}`} className="hidden md:inline-flex" />
          <AddToCalendar id={o.id} opens={o.opens} closes={o.closes} />
          <Button
            className="hidden md:inline-flex"
            nativeButton={false}
            render={<a href={o.applyUrl} target="_blank" rel="noopener noreferrer" />}
          >
            Apply on {o.company}&apos;s site
            <ExternalLinkIcon />
          </Button>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-8">
          <Card size="sm"><CardContent><dl className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-3">
            <Fact label="Salary">
              {formatSalary(o.salary, o.salaryMax)}
              {o.salaryNote && <span className="block text-muted-foreground">{o.salaryNote}</span>}
            </Fact>
            <Fact label="Locations" wide={o.locations.length > 2}>
              {o.locations.length ? o.locations.join(", ") : "Not published"}
              {o.workPattern && <span className="block text-muted-foreground">{WORK_PATTERN[o.workPattern]}</span>}
            </Fact>
            <Fact label="Applications close">
              {o.closes ? formatDate(o.closes) : o.rolling ? "Rolling" : "Not published"}
              {o.rolling && o.closes && <span className="block text-muted-foreground">May close early</span>}
            </Fact>
            <Fact label="Applications open">{formatDate(o.opens)}</Fact>
            <Fact label="Start date">{formatDate(o.starts)}</Fact>
            <Fact label="Duration">{o.duration ?? "Not published"}</Fact>
            {o.eligibility && (
              <Fact label="Who can apply" wide>
                {o.eligibility}
              </Fact>
            )}
            {o.qualification && (
              <Fact label="Qualification" wide={o.qualification.length > 30}>
                {o.qualification}
                {course && (
                  <Link href={`/courses/${course.slug}`} className="block text-brand hover:underline">
                    What you&apos;ll learn
                  </Link>
                )}
              </Fact>
            )}
            {!o.qualification && course && (
              <Fact label="Course" wide={course.title.length > 30}>
                <Link href={`/courses/${course.slug}`} className="text-brand hover:underline">
                  {course.title}
                </Link>
              </Fact>
            )}
            {o.trainingProvider && (
              <Fact label="Training provider" wide={o.trainingProvider.length > 30}>
                {o.trainingProvider}
              </Fact>
            )}
            {o.visaSponsorship !== null && (
              <Fact label="Visa sponsorship">{o.visaSponsorship ? "Available" : "Not available"}</Fact>
            )}
          </dl></CardContent></Card>

          <section aria-labelledby="about-role" className="space-y-3">
            <h2 id="about-role" className="text-lg font-semibold">About the role</h2>
            {o.description ? (
              <Markdown>{o.description}</Markdown>
            ) : (
              <p className="text-sm text-muted-foreground">
                No description yet.{" "}
                <a href={githubEditUrl(o.file)} target="_blank" rel="noopener noreferrer" className="underline">
                  Add one from the employer&apos;s page
                </a>
                .
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <Card size="sm"><CardContent className="space-y-3 text-sm">
            <h2 className="font-semibold">Prepare your application</h2>
            <Link href={`/cover-letter?role=${o.id}`} className="flex items-center gap-1.5 text-brand">
              <MailIcon className="size-4" /> Write a cover letter for this role
            </Link>
            <Link href={`/coach?role=${o.id}`} className="flex items-center gap-1.5 text-brand">
              <MessageCircleIcon className="size-4" /> Mock interview with an AI coach
            </Link>
            <Link href="/interview" className="flex items-center gap-1.5 text-brand">
              <VideoIcon className="size-4" /> Practise a video interview
            </Link>
            <p className="text-muted-foreground">
              Save the role to track your application, or follow{" "}
              <Link href="/course" className="text-brand">the free course</Link>.
            </p>
          </CardContent></Card>
          <Card size="sm"><CardContent className="space-y-3 text-sm">
            <h2 className="font-semibold">Source and accuracy</h2>
            <p className="text-muted-foreground">
              {o.lastVerified ? (
                <>Last checked against the employer&apos;s site on <strong className="text-foreground">{formatDate(o.lastVerified)}</strong>.</>
              ) : (
                <>These details haven&apos;t been verified yet.</>
              )}{" "}
              Always confirm dates and eligibility on the official page before applying.
            </p>
            <a href={o.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-brand">
              <ExternalLinkIcon className="size-4" /> Official source
            </a>
            <a href={githubEditUrl(o.file)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-brand">
              <PencilIcon className="size-4" /> Edit this listing
            </a>
            <a
              href={githubNewIssueUrl("report-problem.yml", `Problem with ${o.id}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-brand"
            >
              <FlagIcon className="size-4" /> Report a problem
            </a>
          </CardContent></Card>
        </aside>
      </div>

      {moreFromCompany.length > 0 && (
        <section aria-labelledby="more" className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <h2 id="more" className="text-lg font-semibold">More from {o.company}</h2>
            <Link
              href={`/roles?q=${encodeURIComponent(o.company)}`}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              All {o.company} roles <ArrowRightIcon className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {moreFromCompany.map((x) => (
              <RoleCard key={x.id} role={x} />
            ))}
          </div>
        </section>
      )}

      {/* Phones: Apply stays in reach while reading. Sticky (not fixed), so it stops above the footer. */}
      <div className="sticky bottom-0 z-30 -mx-4 flex gap-2 border-t bg-background/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
        <SaveButton id={o.id} title={`${o.title} at ${o.company}`} className="h-11" />
        <Button
          className="h-11 flex-1"
          nativeButton={false}
          render={<a href={o.applyUrl} target="_blank" rel="noopener noreferrer" />}
        >
          Apply on {o.company}&apos;s site
          <ExternalLinkIcon />
        </Button>
      </div>
    </div>
  );
}
