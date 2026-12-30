import { ArrowRightIcon, ExternalLinkIcon, FileTextIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/site/link";
import { notFound } from "next/navigation";

import { KsbExplorer } from "@/components/courses/ksb-explorer";
import { RoleCard } from "@/components/roles/role-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { site } from "@/config/site";
import { plural } from "@/lib/format";
import { toSummary } from "@/lib/roles";
import { formatMonths, getStandard, getStandards, isOpen, providersForStandard, rolesForStandard } from "@/lib/standards";

// Anything not pre-rendered is a real 404, not a soft one.
export const dynamicParams = false;

export function generateStaticParams() {
  return getStandards().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const s = getStandard((await params).slug);
  if (!s) return {};
  const open = rolesForStandard(s).filter((o) => isOpen(o, new Date().toISOString().slice(0, 10))).length;
  return {
    title: `${s.title} degree apprenticeship (Level ${s.level}): course guide`,
    description: `What you'd learn on the Level ${s.level} ${s.title.toLowerCase()} apprenticeship: duties, knowledge, skills, specialisms, typical job titles and length${open ? `, plus ${plural(open, "open role")}` : ""}.`,
    alternates: { canonical: `/courses/${s.slug}`, types: { "text/markdown": `/courses/${s.slug}.md` } },
  };
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 space-y-0.5">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const s = getStandard((await params).slug);
  if (!s) notFound();

  const today = new Date().toISOString().slice(0, 10);
  const roles = rolesForStandard(s);
  const open = roles
    .filter((o) => isOpen(o, today))
    .sort((a, b) => (a.closes ?? "9999").localeCompare(b.closes ?? "9999") || a.company.localeCompare(b.company));
  const employers = [...new Set(roles.map((o) => o.company))];
  const providers = providersForStandard(s);

  const jsonLd = JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "EducationalOccupationalProgram",
      name: `${s.title} degree apprenticeship`,
      description: s.overview,
      programType: "Apprenticeship",
      educationalCredentialAwarded: `Level ${s.level} apprenticeship${s.degree === "integrated" ? " with an integrated degree" : ""}`,
      ...(s.durationMonths && { timeToComplete: `P${s.durationMonths}M` }),
      occupationalCategory: s.jobTitles,
      url: `${site.url}/courses/${s.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Course Researcher", item: `${site.url}/courses` },
        { "@type": "ListItem", position: 2, name: s.title },
      ],
    },
  ]).replace(/</g, "\\u003c");

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground [&_a]:-my-2 [&_a]:inline-block [&_a]:py-2">
        <Link href="/courses" className="hover:text-foreground">Course Researcher</Link>
        {s.route && (
          <>
            {" / "}
            <Link href={`/courses?route=${encodeURIComponent(s.route)}`} className="hover:text-foreground">{s.route}</Link>
          </>
        )}
      </nav>

      <header className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary">Level {s.level}</Badge>
          {s.degree === "integrated" && <Badge variant="outline">Degree included</Badge>}
          <Badge variant="outline">{s.reference}</Badge>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">{s.title}</h1>
        {s.overview && <p className="max-w-3xl text-lg text-muted-foreground">{s.overview}</p>}
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-10">
          <Card size="sm"><CardContent><dl className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-3">
            <Fact label="Typical length">{formatMonths(s.durationMonths)}</Fact>
            <Fact label="Final assessment">
              {s.assessmentMonths ? `About ${plural(s.assessmentMonths, "month")}, at the end` : "At the end of the course"}
            </Fact>
            <Fact label="Tuition fees">
              None for you
              {s.maxFunding && <span className="block text-muted-foreground">Training worth up to {gbp.format(s.maxFunding)}</span>}
            </Fact>
            <Fact label="Specialisms">{s.options.length ? s.options.length : "None: one route"}</Fact>
            {s.professionalRecognition.length > 0 && (
              <Fact label="Professional recognition">
                {s.professionalRecognition.map((p) => `${p.body}${p.level ? ` (${p.level})` : ""}`).join("; ")}
              </Fact>
            )}
            {s.regulatedBody && <Fact label="Regulated by">{s.regulatedBody}</Fact>}
          </dl></CardContent></Card>

          {s.summary && (
            <section aria-labelledby="the-job" className="space-y-3">
              <h2 id="the-job" className="text-lg font-semibold">The job you&apos;re training for</h2>
              <div className="max-w-3xl space-y-3 text-sm leading-6 text-muted-foreground">
                {s.summary.split(/\n\n+/).slice(0, 4).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {s.jobTitles.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {s.jobTitles.map((t) => (
                    <Badge key={t} variant="outline">{t}</Badge>
                  ))}
                </div>
              )}
            </section>
          )}

          <section aria-labelledby="ksbs" className="space-y-3">
            <div className="space-y-1">
              <h2 id="ksbs" className="text-lg font-semibold">What the course covers</h2>
              <p className="max-w-3xl text-sm text-muted-foreground">
                Every apprentice on this course is assessed against the same knowledge, skills and behaviours (KSBs). Use them to
                check the course suits you, and to plan examples for your application and interviews: questions often map straight
                onto them.
              </p>
            </div>
            <KsbExplorer options={s.options} duties={s.duties} knowledge={s.knowledge} skills={s.skills} behaviours={s.behaviours} />
          </section>
        </div>

        <aside className="space-y-4">
          <Card size="sm"><CardContent className="space-y-3 text-sm">
            <h2 className="font-semibold">Who&apos;s hiring</h2>
            {roles.length === 0 ? (
              <p className="text-muted-foreground">No listed roles train towards this course yet.</p>
            ) : (
              <>
                <p className="text-muted-foreground">
                  {plural(open.length, "open role")} on this course{roles.length > open.length ? ` (${roles.length} listed in total)` : ""}, from{" "}
                  {plural(employers.length, "employer")}.
                </p>
                <ul className="space-y-1">
                  {employers.slice(0, 8).map((e) => (
                    <li key={e}>
                      <Link href={`/roles?q=${encodeURIComponent(e)}`} className="text-brand hover:underline">{e}</Link>
                    </li>
                  ))}
                </ul>
                {employers.length > 8 && <p className="text-muted-foreground">and {employers.length - 8} more</p>}
              </>
            )}
          </CardContent></Card>

          {providers.length > 0 && (
            <Card size="sm"><CardContent className="space-y-3 text-sm">
              <h2 className="font-semibold">Universities and colleges</h2>
              <p className="text-muted-foreground">Where apprentices in these listings study. Each employer picks its own.</p>
              <ul className="space-y-1">
                {providers.slice(0, 10).map((p) => (
                  <li key={p.name} className="flex justify-between gap-2">
                    <span>{p.name}</span>
                    <span className="shrink-0 text-muted-foreground">{plural(p.roles, "role")}</span>
                  </li>
                ))}
              </ul>
            </CardContent></Card>
          )}

          <Card size="sm"><CardContent className="space-y-3 text-sm">
            <h2 className="font-semibold">Official documents</h2>
            {s.standardUrl && (
              <a href={s.standardUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-brand">
                <ExternalLinkIcon className="size-4" /> The standard on Skills England
              </a>
            )}
            {s.assessmentPlanUrl && (
              <a href={s.assessmentPlanUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-brand">
                <FileTextIcon className="size-4" /> How the final assessment works
              </a>
            )}
            <p className="text-xs text-muted-foreground">
              Version {s.version}. Contains public sector information licensed under the Open Government Licence v3.0.
            </p>
          </CardContent></Card>
        </aside>
      </div>

      {open.length > 0 && (
        <section aria-labelledby="open-roles" className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <h2 id="open-roles" className="text-lg font-semibold">Open roles on this course</h2>
            <Link href="/roles" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              All roles <ArrowRightIcon className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {open.map((o) => (
              <RoleCard key={o.id} role={toSummary(o)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
