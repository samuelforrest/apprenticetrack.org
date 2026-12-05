import { ExternalLinkIcon, MessageCircleQuestionIcon, NewspaperIcon, SearchIcon } from "lucide-react";
import Link from "next/link";

import { InterviewPrep, PrintButton } from "@/components/employers/interview-notes";
import { Badge } from "@/components/ui/badge";
import type { EmployerProfile } from "@/lib/employer-profiles";
import type { EmployerStats } from "@/lib/employer-stats";
import { formatDate } from "@/lib/format";
import type { RoleGroup } from "@/lib/roles";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5 sm:grid-cols-[9rem_1fr] sm:gap-4">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase sm:pt-0.5">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function Card({ title, icon: Icon, children }: { title: string; icon?: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <div className="space-y-3 rounded-2xl border p-5 text-sm break-inside-avoid print:rounded-none print:border-x-0 print:border-b-0 print:px-0">
      <h3 className="flex items-center gap-2 font-semibold">
        {Icon && <Icon className="size-4 text-primary" aria-hidden />}
        {title}
      </h3>
      {children}
    </div>
  );
}

/** Questions interviewers commonly ask about the employer itself, worded for this one. */
function likelyQuestions(name: string, s: EmployerStats, profile: EmployerProfile | null) {
  const qs = [
    `Why do you want to work for ${name}, rather than one of our competitors?`,
    `What do you know about ${name} and what we do?`,
    profile?.divisions.length
      ? `Which part of our business interests you most: ${profile.divisions.slice(0, 3).map((d) => d.name).join(", ")}?`
      : `Which part of our work interests you most, and why?`,
    profile?.news.length ? `Have you seen any recent news about ${name}? What did you think?` : `What's a challenge facing our industry right now?`,
    s.qualifications.length
      ? `Why this apprenticeship, and what do you know about the ${s.qualifications[0][0]} qualification?`
      : `What do you know about the qualification you'd study?`,
    `How would you balance full-time work with studying for a degree?`,
  ];
  return qs;
}

/** Good questions to ask at the end of an interview, using what we know about the programme. */
function questionsToAsk(name: string, s: EmployerStats) {
  const provider = s.providers[0]?.[0];
  return [
    provider
      ? `How do apprentices split their time between work and study with ${provider}? Is it day release or blocks?`
      : `How is study time organised: day release, or blocks at university?`,
    `What kind of projects might I work on in my first year?`,
    `Who would support me day to day? Is there a mentor or a buddy who's a current apprentice?`,
    `What do your most successful apprentices have in common?`,
    `What usually happens at the end of the apprenticeship at ${name}?`,
  ];
}

function researchLinks(g: RoleGroup, profile: EmployerProfile | null) {
  const q = encodeURIComponent(g.name);
  return [
    profile?.careersUrl ? { href: profile.careersUrl, label: "Their careers site" } : null,
    g.website ? { href: g.website, label: "Their website" } : null,
    { href: `https://news.google.com/search?q=${q}&hl=en-GB&gl=GB&ceid=GB:en`, label: `Latest ${g.name} news` },
    { href: `https://www.google.com/search?q=${encodeURIComponent(`${g.name} annual report`)}`, label: "Their annual report" },
    { href: `https://www.linkedin.com/search/results/companies/?keywords=${q}`, label: "LinkedIn page and apprentices' posts" },
    { href: `https://find-and-update.company-information.service.gov.uk/search/companies?q=${q}`, label: "Companies House record" },
  ].filter((x): x is { href: string; label: string } => x !== null);
}

/** Everything to know about an employer before an interview, as a printable fact file. */
export function FactFile({ group: g, stats: s, profile }: { group: RoleGroup; stats: EmployerStats; profile: EmployerProfile | null }) {
  const hasFacts =
    !!profile &&
    !!(profile.whatTheyDo || profile.founded || profile.leadership || profile.revenue || profile.employees || profile.divisions.length);

  const checklist = [
    `Explain in one sentence what ${g.name} does`,
    `Know which part of ${g.name} the role sits in`,
    `Read one recent news story about ${g.name}`,
    `Pick a project or product to mention, and why it interests you`,
    `Prepare your answer to “Why ${g.name}?”`,
    "Prepare three questions to ask them",
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">
          What to know about {g.name} before an interview or assessment centre.{" "}
          {hasFacts ? (
            <>
              Facts checked on <strong className="text-foreground">{formatDate(profile.lastVerified)}</strong>: company details change, so
              check the latest before your interview.
            </>
          ) : (
            <>We haven&apos;t researched {g.name} in depth yet, so use the links below to fill in the gaps.</>
          )}
        </p>
        <PrintButton />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 print:block print:space-y-4">
        <Card title="Company at a glance">
          <dl className="space-y-3">
            {profile?.whatTheyDo && <Row label="What they do">{profile.whatTheyDo}</Row>}
            {profile?.founded && <Row label="Founded">{profile.founded}</Row>}
            {profile?.headquarters && <Row label="Headquarters">{profile.headquarters}</Row>}
            {profile?.leadership && <Row label="Leadership">{profile.leadership}</Row>}
            {profile?.employees && <Row label="Employees">{profile.employees}</Row>}
            {profile?.revenue && <Row label="Revenue">{profile.revenue}</Row>}
            {profile?.ownership && <Row label="Ownership">{profile.ownership}</Row>}
            <Row label="Sectors">{g.sectors.join(", ")}</Row>
            <Row label="Apprentice locations">{g.locations.length ? g.locations.slice(0, 8).join(", ") : "Not published"}</Row>
            {s.providers.length > 0 && (
              <Row label="Universities">
                {s.providers
                  .slice(0, 4)
                  .map(([p]) => p)
                  .join(", ")}
              </Row>
            )}
          </dl>
        </Card>

        {profile && profile.divisions.length > 0 && (
          <Card title="How the business is organised">
            <ul className="space-y-2.5">
              {profile.divisions.map((d) => (
                <li key={d.name}>
                  <span className="font-medium">{d.name}:</span> <span className="text-muted-foreground">{d.detail}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {profile && profile.knownFor.length > 0 && (
          <Card title="Known for">
            <ul className="ml-4 list-disc space-y-1.5 marker:text-muted-foreground">
              {profile.knownFor.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
          </Card>
        )}

        {profile && profile.talkingPoints.length > 0 && (
          <Card title="Worth mentioning in an interview">
            <ul className="ml-4 list-disc space-y-1.5 marker:text-muted-foreground">
              {profile.talkingPoints.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Card>
        )}

        {profile && profile.news.length > 0 && (
          <Card title="Recent news" icon={NewspaperIcon}>
            <ul className="space-y-2.5">
              {profile.news.map((n) => (
                <li key={n.url}>
                  <a href={n.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {n.headline}
                  </a>
                  <span className="block text-xs text-muted-foreground">{n.date}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {profile && profile.competitors.length > 0 && (
          <Card title="Competitors and peers">
            <p className="text-muted-foreground">Knowing who they compete with helps you answer &ldquo;Why us, not them?&rdquo;</p>
            <div className="flex flex-wrap gap-1.5">
              {profile.competitors.map((c) => (
                <Badge key={c} variant="outline">{c}</Badge>
              ))}
            </div>
          </Card>
        )}

        <Card title="Questions they might ask you" icon={MessageCircleQuestionIcon}>
          <ol className="ml-4 list-decimal space-y-1.5 marker:text-muted-foreground">
            {likelyQuestions(g.name, s, profile).map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
          <p className="text-muted-foreground print:hidden">
            Practise them out loud with{" "}
            <Link href="/interview" className="text-primary">video interview practice</Link> or a{" "}
            <Link href={`/coach?role=${g.roles[0].id}`} className="text-primary">mock interview with an AI coach</Link>.
          </p>
        </Card>

        <Card title="Questions to ask them">
          <ol className="ml-4 list-decimal space-y-1.5 marker:text-muted-foreground">
            {questionsToAsk(g.name, s).map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
          <p className="text-muted-foreground">Pick two or three, and skip any already answered during the interview.</p>
        </Card>

        <Card title="Research it yourself" icon={SearchIcon}>
          <ul className="space-y-1.5">
            {researchLinks(g, profile).map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                  {l.label} <ExternalLinkIcon className="size-3" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </Card>

        <InterviewPrep slug={g.slug} name={g.name} checklist={checklist} />
      </div>

      {profile && hasFacts && (
        <p className="text-xs text-muted-foreground">
          Sources:{" "}
          {profile.sources.map((src, i) => (
            <span key={src.url}>
              {i > 0 && " · "}
              <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                {src.title}
              </a>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
