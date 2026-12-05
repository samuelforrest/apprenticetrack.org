import {
  BriefcaseIcon,
  CalendarDaysIcon,
  CheckIcon,
  ClipboardListIcon,
  ExternalLinkIcon,
  GraduationCapIcon,
  LightbulbIcon,
  MailIcon,
  MessageCircleIcon,
  PencilIcon,
  SparklesIcon,
  VideoIcon,
} from "lucide-react";
import Link from "next/link";

import { FactFile } from "@/components/employers/fact-file";
import { LiveFacts } from "@/components/employers/live-facts";
import { Markdown } from "@/components/markdown";
import { AlertsMenu } from "@/components/roles/alerts-menu";
import { CompanyLogo } from "@/components/roles/company-logo";
import { RoleList } from "@/components/roles/role-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { ASSESSMENTS, type EmployerProfile } from "@/lib/employer-profiles";
import { employerFaq, monthName, similarEmployers, type EmployerStats } from "@/lib/employer-stats";
import { formatDate, formatSalary, plural } from "@/lib/format";
import { toSummary, type RoleGroup } from "@/lib/roles";
import { employerPath, universityPath } from "@/lib/slug";

const WORK_PATTERN = { "on-site": "On-site", hybrid: "Hybrid", remote: "Remote" } as Record<string, string>;

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function Section({
  id,
  title,
  icon: Icon,
  print = false,
  children,
}: {
  id: string;
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  /** Only the fact file is printed; every other section is hidden on paper. */
  print?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`scroll-mt-20 space-y-4 ${print ? "" : "print:hidden"}`}>
      <h2 id={`${id}-h`} className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        {Icon && <Icon className="size-[18px] text-primary" aria-hidden />}
        {title}
      </h2>
      {children}
    </section>
  );
}

const newProfileUrl = (slug: string, name: string) =>
  `${site.repoUrl}/new/main/content/employers?filename=${slug}.md&value=${encodeURIComponent(
    `---\nname: "${name}"\nsummary: ""\ncareers_url: ""\nprocess:\n  - stage: "Online application"\n    detail: ""\n    type: online-application\nsources:\n  - title: ""\n    url: ""\nlast_verified: ${new Date().toISOString().slice(0, 10)}\n---\n`,
  )}`;

/** A detailed employer page: facts from listings, a hiring guide when we have one, and every role. */
export function EmployerPage({ group: g, stats: s, profile }: { group: RoleGroup; stats: EmployerStats; profile: EmployerProfile | null }) {
  const faq = employerFaq(g, s);
  const similar = similarEmployers(g);
  const firstRole = g.roles[0];

  const jsonLd = JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: g.name,
      ...(g.website && { url: g.website }),
      ...(profile?.headquarters && { address: { "@type": "PostalAddress", addressLocality: profile.headquarters, addressCountry: "GB" } }),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ]).replace(/</g, "\\u003c");

  const contents = [
    { id: "overview", label: "Overview" },
    { id: "fact-file", label: "Interview fact file" },
    { id: "how-to-apply", label: "How to get in" },
    { id: "programme", label: "The programme" },
    { id: "roles", label: `Roles (${g.roles.length})` },
    { id: "dates", label: "Key dates" },
    { id: "prepare", label: "Prepare" },
    { id: "faq", label: "FAQs" },
  ];

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      <nav aria-label="Breadcrumb" className="print:hidden text-sm text-muted-foreground [&_a]:-my-2 [&_a]:inline-block [&_a]:py-2">
        <Link href="/employers" className="hover:text-foreground">Employers</Link>
      </nav>

      <header className="flex flex-col gap-5 md:flex-row md:items-start print:block">
        <CompanyLogo src={g.logoUrl} name={g.name} size="lg" />
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">{g.name} degree apprenticeships</h1>
          <p className="max-w-2xl text-muted-foreground">
            {profile?.summary ??
              `${plural(g.roles.length, "degree apprenticeship listing")} from ${g.name}, studying with ${plural(s.providers.length, "training provider")}.`}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {s.levels.map((l) => (
              <Badge key={l} variant="secondary">Level {l}</Badge>
            ))}
            {g.sectors.slice(0, 4).map((sector) => (
              <Badge key={sector} variant="outline">{sector}</Badge>
            ))}
            {profile && (
              <Badge className="gap-1">
                <SparklesIcon className="size-3" aria-hidden /> Hiring guide
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <AlertsMenu filters={{ q: g.name, level: "all", sector: "all", location: "all" }} />
          {(profile?.careersUrl ?? g.website) && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href={profile?.careersUrl ?? g.website!} target="_blank" rel="noopener noreferrer" />}
            >
              {profile ? "Careers site" : "Website"}
              <ExternalLinkIcon data-icon="inline-end" />
            </Button>
          )}
        </div>
      </header>

      <nav aria-label="On this page" className="print:hidden flex flex-wrap gap-1.5 border-y py-3 text-sm">
        {contents.map((c) => (
          <a key={c.id} href={`#${c.id}`} className="rounded-md px-2.5 py-1 text-muted-foreground hover:bg-muted hover:text-foreground">
            {c.label}
          </a>
        ))}
      </nav>

      <Section id="overview" title="Overview">
        <dl className="grid grid-cols-2 gap-5 rounded-2xl border p-5 sm:grid-cols-3 lg:grid-cols-4">
          <LiveFacts roles={g.roles.map((o) => ({ opens: o.opens, closes: o.closes }))} />
          <Fact label="Starting salary">
            {s.salary.min !== null ? formatSalary(s.salary.min, s.salary.max) : "Not published"}
            {s.salary.median !== null && s.salary.published > 2 && (
              <span className="block text-muted-foreground">Median {formatSalary(s.salary.median)}</span>
            )}
          </Fact>
          <Fact label="Qualification levels">{s.levels.map((l) => (l === 6 ? "Level 6 (bachelor's)" : "Level 7 (master's)")).join(", ")}</Fact>
          <Fact label="Locations">
            {g.locations.length ? `${g.locations.slice(0, 3).join(", ")}${g.locations.length > 3 ? ` +${g.locations.length - 3} more` : ""}` : "Not published"}
          </Fact>
          <Fact label="Training providers">{s.providers.length || "Not published"}</Fact>
          {s.durations.length > 0 && <Fact label="Typical length">{s.durations[0][0]}</Fact>}
          {s.workPatterns.length > 0 && <Fact label="Working pattern">{s.workPatterns.map(([w]) => WORK_PATTERN[w] ?? w).join(", ")}</Fact>}
          {s.visa !== null && <Fact label="Visa sponsorship">{s.visa ? "On some roles" : "Not offered"}</Fact>}
        </dl>
        {profile?.body && <Markdown className="max-w-3xl">{profile.body}</Markdown>}
      </Section>

      <Section id="fact-file" title={`${g.name} interview fact file`} icon={BriefcaseIcon} print>
        <FactFile group={g} stats={s} profile={profile} />
      </Section>

      <Section id="how-to-apply" title="How to get in" icon={ClipboardListIcon}>
        {profile && profile.process.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <ol className="relative space-y-5 border-l pl-6">
              {profile.process.map((step, i) => {
                const a = step.type ? ASSESSMENTS[step.type] : null;
                return (
                  <li key={i} className="relative space-y-1">
                    <span className="absolute -left-[33px] flex size-5 items-center justify-center rounded-full border bg-background text-[11px] font-semibold tabular-nums">
                      {i + 1}
                    </span>
                    <p className="font-medium">{step.stage}</p>
                    <p className="text-sm text-muted-foreground">{step.detail}</p>
                    {a?.practice && (
                      <Link href={a.practice.href} className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
                        Practise: {a.practice.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
            <aside className="space-y-4">
              {profile.tips.length > 0 && (
                <div className="space-y-3 rounded-2xl border p-5 text-sm">
                  <h3 className="flex items-center gap-2 font-semibold">
                    <LightbulbIcon className="size-4 text-primary" aria-hidden /> Tips
                  </h3>
                  <ul className="space-y-2">
                    {profile.tips.map((t) => (
                      <li key={t} className="flex gap-2">
                        <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {profile.values.length > 0 && (
                <div className="space-y-2 rounded-2xl border p-5 text-sm">
                  <h3 className="font-semibold">What they look for</h3>
                  <p className="text-muted-foreground">Refer to these in your application and interview answers.</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.values.map((v) => (
                      <Badge key={v} variant="outline">{v}</Badge>
                    ))}
                  </div>
                </div>
              )}
              <div className="space-y-2 rounded-2xl border p-5 text-xs text-muted-foreground">
                <p>
                  From {g.name}&apos;s own careers pages, checked on <strong className="text-foreground">{formatDate(profile.lastVerified)}</strong>.
                  Processes change and can differ by programme, so confirm on the advert.
                </p>
                <ul className="space-y-1">
                  {profile.sources.map((src) => (
                    <li key={src.url}>
                      <a href={src.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary">
                        {src.title} <ExternalLinkIcon className="size-3" aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
                <a href={`${site.repoUrl}/edit/main/${profile.file}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary">
                  <PencilIcon className="size-3" aria-hidden /> Suggest a correction
                </a>
              </div>
            </aside>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                We haven&apos;t written a hiring guide for {g.name} yet. Most degree apprenticeship employers follow a similar
                process, so prepare for these stages and check the advert for details:
              </p>
              <ol className="space-y-3 text-sm">
                {[
                  ["Online application", "Your details, grades and often one to three questions such as “Why this apprenticeship?”", "/course/why-this-apprenticeship", "How to answer “why this role?”"],
                  ["Online tests", "Commonly situational judgement, numerical or verbal reasoning, or game-based assessments.", "/situational-judgement", "Situational judgement practice"],
                  ["Video interview", "Recorded answers to motivation, strengths and “tell me about a time” questions.", "/interview", "Video interview practice"],
                  ["Assessment centre or final interview", "Group exercises, a presentation or case study, and a final interview.", "/course/assessment-centres", "Assessment centre guide"],
                ].map(([stage, detail, href, label], i) => (
                  <li key={stage} className="flex gap-3">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold">{i + 1}</span>
                    <span>
                      <span className="font-medium">{stage}.</span> <span className="text-muted-foreground">{detail}</span>{" "}
                      <Link href={href} className="text-primary hover:underline">{label}</Link>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="space-y-3 rounded-2xl border border-dashed p-5 text-sm">
              <p className="font-medium">Been through {g.name}&apos;s process?</p>
              <p className="text-muted-foreground">
                Help the next applicants: add the stages, tests and tips from {g.name}&apos;s careers site, with links to your sources.
              </p>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <a
                    href={profile ? `${site.repoUrl}/edit/main/${profile.file}` : newProfileUrl(g.slug, g.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <PencilIcon /> Write the hiring guide
              </Button>
            </div>
          </div>
        )}
      </Section>

      <Section id="programme" title="The programme" icon={GraduationCapIcon}>
        <div className="grid gap-4 md:grid-cols-2">
          {profile && profile.programme.length > 0 && (
            <div className="space-y-2 rounded-2xl border p-5 text-sm md:col-span-2">
              <h3 className="font-semibold">What to expect</h3>
              <ul className="ml-4 list-disc space-y-1.5 marker:text-muted-foreground">
                {profile.programme.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          )}
          {s.qualifications.length > 0 && (
            <div className="space-y-2 rounded-2xl border p-5 text-sm">
              <h3 className="font-semibold">Qualifications you can study</h3>
              <ul className="space-y-1.5">
                {s.qualifications.slice(0, 8).map(([q, n]) => (
                  <li key={q} className="flex justify-between gap-3">
                    <span>{q}</span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">{plural(n, "role")}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {s.providers.length > 0 && (
            <div className="space-y-2 rounded-2xl border p-5 text-sm">
              <h3 className="font-semibold">Where you&apos;d study</h3>
              <ul className="space-y-1.5">
                {s.providers.slice(0, 8).map(([p, n]) => (
                  <li key={p} className="flex justify-between gap-3">
                    <Link href={universityPath(p)} className="text-primary hover:underline">{p}</Link>
                    <span className="shrink-0 text-muted-foreground tabular-nums">{plural(n, "role")}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {s.eligibility.length > 0 && (
            <div className="space-y-2 rounded-2xl border p-5 text-sm md:col-span-2">
              <h3 className="font-semibold">Typical entry requirements</h3>
              <ul className="space-y-2">
                {s.eligibility.map(([e, n]) => (
                  <li key={e} className="space-y-0.5">
                    <p>{e}</p>
                    <p className="text-xs text-muted-foreground">Asked for by {plural(n, "listing")}</p>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground">Requirements differ by programme: check each role.</p>
            </div>
          )}
        </div>
      </Section>

      <Section id="roles" title="Roles">
        <RoleList roles={g.roles.map(toSummary)} />
      </Section>

      <Section id="dates" title="Key dates" icon={CalendarDaysIcon}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl border p-5 text-sm">
            <h3 className="font-semibold">Closing dates by month</h3>
            {s.deadlinesByMonth.length ? (
              <ul className="space-y-2">
                {s.deadlinesByMonth.map(([month, n]) => {
                  const max = Math.max(...s.deadlinesByMonth.map(([, c]) => c));
                  return (
                    <li key={month} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-3">
                      <span>{monthName(month)}</span>
                      <span className="h-2 rounded-full bg-primary/80" style={{ width: `${Math.max(6, (n / max) * 100)}%` }} aria-hidden />
                      <span className="text-muted-foreground tabular-nums">{n}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-muted-foreground">No closing dates published.</p>
            )}
            {s.rolling > 0 && (
              <p className="text-xs text-muted-foreground">
                {plural(s.rolling, "role")} may close early once enough people apply.
              </p>
            )}
          </div>
          <div className="space-y-3 rounded-2xl border p-5 text-sm">
            <h3 className="font-semibold">Timeline</h3>
            <dl className="space-y-2">
              {s.firstOpens && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Earliest opening date</dt>
                  <dd>{formatDate(s.firstOpens)}</dd>
                </div>
              )}
              {s.firstCloses && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Earliest closing date</dt>
                  <dd>{formatDate(s.firstCloses)}</dd>
                </div>
              )}
              {s.lastCloses && (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Latest closing date</dt>
                  <dd>{formatDate(s.lastCloses)}</dd>
                </div>
              )}
              {s.starts.map(([month, n]) => (
                <div key={month} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Starts</dt>
                  <dd>
                    {monthName(month)} <span className="text-muted-foreground">({plural(n, "role")})</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-muted-foreground">
              Use <strong className="text-foreground">Get alerts</strong> above to add every {g.name} deadline to your calendar.
            </p>
          </div>
        </div>
      </Section>

      <Section id="prepare" title={`Prepare for ${g.name}`} icon={SparklesIcon}>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { href: `/cover-letter?role=${firstRole.id}`, icon: MailIcon, title: "Write a cover letter", body: `Filled in with a ${g.name} role to start from.` },
            { href: `/coach?role=${firstRole.id}`, icon: MessageCircleIcon, title: "Mock interview", body: `An AI coach briefed with a ${g.name} role.` },
            { href: "/interview", icon: VideoIcon, title: "Video interview practice", body: "Timed questions on camera, with a transcript and feedback." },
          ].map(({ href, icon: Icon, title, body }) => (
            <Link key={title} href={href} className="group space-y-1 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/50">
              <Icon className="size-4 text-primary" aria-hidden />
              <p className="font-medium group-hover:text-primary">{title}</p>
              <p className="text-sm text-muted-foreground">{body}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section id="faq" title={`${g.name} degree apprenticeship FAQs`}>
        <div className="divide-y rounded-2xl border">
          {faq.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="cursor-pointer list-none font-medium marker:hidden [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-3">
                  {f.q}
                  <span className="text-muted-foreground transition-transform group-open:rotate-45" aria-hidden>+</span>
                </span>
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      {similar.length > 0 && (
        <section aria-label="Similar employers" className="space-y-3 print:hidden">
          <h2 className="text-lg font-semibold">Similar employers</h2>
          <div className="flex flex-wrap gap-2">
            {similar.map((x) => (
              <Link
                key={x.slug}
                href={employerPath(x.name)}
                className="inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-sm transition-colors hover:border-foreground/15 hover:bg-muted/40 hover:text-primary"
              >
                {x.name}
                <span className="text-xs text-muted-foreground tabular-nums">{x.roles.length}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <p className="text-sm text-muted-foreground print:hidden">
        Listings last checked {s.lastVerified ? formatDate(s.lastVerified) : "recently"}. Missing a role?{" "}
        <Link href="/about#contribute" className="text-primary hover:underline">
          Add it
        </Link>
        . Always check details on {g.name}&apos;s site before applying.
      </p>
    </div>
  );
}
