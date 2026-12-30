"use client";

import { CheckIcon, CopyIcon, DownloadIcon, LoaderCircleIcon, RotateCcwIcon, XIcon } from "lucide-react";
import Link from "@/components/site/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { copyText } from "@/components/ai/copy-button";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  body,
  checkLetter,
  emptyLetter,
  exampleParagraphs,
  PARAGRAPHS,
  plainText,
  salutation,
  signOff,
  today,
  type CoverLetter,
  type ParagraphKey,
} from "@/lib/cover-letter";
import { cn } from "@/lib/utils";

export type RoleOption = { id: string; title: string; company: string };

const label = (o: RoleOption) => `${o.title} · ${o.company}`;

/** Nothing is saved or uploaded: a reload resets the letter, and downloading or copying is how people keep it. */
export function CoverLetterBuilder({ roles }: { roles: RoleOption[] }) {
  const params = useSearchParams();
  // A role passed from a listing (/cover-letter?role=id). This component only renders in the browser
  // (useSearchParams under Suspense), so reading today's date here can't mismatch a pre-render.
  const [initial] = useState(() => {
    const o = roles.find((r) => r.id === params.get("role")) ?? null;
    const letter: CoverLetter = { ...emptyLetter(), date: today() };
    return { letter: o ? withRole(letter, o) : letter, query: o ? label(o) : "" };
  });
  const [letter, setLetter] = useState<CoverLetter>(initial.letter);
  const [roleQuery, setRoleQuery] = useState(initial.query);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (patch: Partial<CoverLetter>) => setLetter((prev) => ({ ...prev, ...patch }));

  const chooseRole = (o: RoleOption) => {
    setRoleQuery(label(o));
    setLetter((prev) => withRole(prev, o));
  };

  const byLabel = useMemo(() => new Map(roles.map((o) => [label(o), o])), [roles]);
  const checks = checkLetter(letter);

  async function downloadPdf() {
    setDownloading(true);
    setError(null);
    try {
      const [{ pdf }, { CoverLetterDocument }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/cover-letter/cover-letter-pdf"),
      ]);
      const blob = await pdf(<CoverLetterDocument letter={letter} />).toBlob();
      const url = URL.createObjectURL(blob);
      const name = letter.name.replace(/[^\p{L}\p{N} '-]/gu, "").trim();
      Object.assign(document.createElement("a"), { href: url, download: `${name ? `${name} ` : ""}cover letter.pdf` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Sorry, the PDF couldn't be created. Try again, or copy the text instead.");
    } finally {
      setDownloading(false);
    }
  }

  const contact = [letter.email, letter.phone, letter.location].filter((s) => s.trim());

  return (
    <PageShell>
      <PageHeader
        title="Cover letter builder"
        description="Write a cover letter for any degree apprenticeship, one paragraph at a time, with guidance and live checks as you go. Download a PDF or copy the text into an application form. Nothing is saved or uploaded."
        actions={
          <>
            <Button size="lg" onClick={downloadPdf} disabled={downloading}>
              {downloading ? <LoaderCircleIcon className="animate-spin" /> : <DownloadIcon />}
              {downloading ? "Creating PDF…" : "Download PDF"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={async () => {
                if (await copyText(plainText(letter))) {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }
              }}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? "Copied" : "Copy text"}
            </Button>
          </>
        }
      />

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm">
          {error}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-4">
          <Panel title="The role" hint="Choose a listing to fill in the company and role, or type your own.">
            <label className="grid gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">Search listed roles</span>
              <Input
                list="cover-letter-roles"
                value={roleQuery}
                placeholder="e.g. Software engineering, Arup…"
                onChange={(e) => {
                  setRoleQuery(e.target.value);
                  const o = byLabel.get(e.target.value);
                  if (o) chooseRole(o);
                }}
              />
              <datalist id="cover-letter-roles">
                {roles.map((o) => (
                  <option key={o.id} value={label(o)} />
                ))}
              </datalist>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Company" value={letter.company} onChange={(v) => set({ company: v })} />
              <Field label="Role" value={letter.role} onChange={(v) => set({ role: v })} />
              <Field
                label="Addressed to"
                value={letter.recipient}
                onChange={(v) => set({ recipient: v })}
                placeholder="e.g. Ms Patel (blank: Hiring Manager)"
                className="sm:col-span-2"
              />
            </div>
          </Panel>

          <Panel title="Your details">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Full name" value={letter.name} onChange={(v) => set({ name: v })} className="sm:col-span-2" />
              <Field label="Email" value={letter.email} onChange={(v) => set({ email: v })} />
              <Field label="Phone" value={letter.phone} onChange={(v) => set({ phone: v })} />
              <Field label="Town or city" value={letter.location} onChange={(v) => set({ location: v })} />
              <Field label="Date" value={letter.date} onChange={(v) => set({ date: v })} />
            </div>
          </Panel>

          {PARAGRAPHS.map((p) => (
            <Panel key={p.key} title={p.label} hint={p.hint}>
              <Textarea rows={5} aria-label={p.label} value={letter[p.key]} onChange={(e) => set({ [p.key]: e.target.value })} />
            </Panel>
          ))}

          <Button
            variant="ghost"
            className="text-muted-foreground"
            onClick={() => {
              if (window.confirm("Reset every paragraph to the example text?")) set(exampleParagraphs(letter.company, letter.role));
            }}
          >
            <RotateCcwIcon /> Reset paragraphs to the example
          </Button>
        </div>

        <div className="space-y-4 lg:sticky lg:top-16">
          <Card size="sm"><CardContent><section className="space-y-3" aria-labelledby="letter-checks">
            <h2 id="letter-checks" className="font-medium">
              Checks <span className="text-muted-foreground">{checks.filter((c) => c.ok).length}/{checks.length}</span>
            </h2>
            <ul className="grid gap-2 text-sm sm:grid-cols-2">
              {checks.map((c) => (
                <li key={c.label} className="flex gap-2">
                  {c.ok ? (
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" aria-label="Done" />
                  ) : (
                    <XIcon className="mt-0.5 size-4 shrink-0 text-warning" aria-label="To do" />
                  )}
                  <span>
                    <span className="font-medium">{c.label}</span>
                    {!c.ok && <span className="block text-xs text-muted-foreground">{c.detail}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </section></CardContent></Card>

          <div
            aria-label="Cover letter preview"
            className="space-y-3 rounded-md bg-white p-8 font-[Helvetica,Arial,sans-serif] text-[13px] leading-relaxed text-[#111] shadow-lg ring-1 ring-black/10 lg:max-h-[calc(100vh-16rem)] lg:overflow-y-auto"
          >
            <div className="text-right">
              {letter.name.trim() && <p className="font-bold">{letter.name}</p>}
              {contact.map((c) => (
                <p key={c} className="text-[#444]">{c}</p>
              ))}
            </div>
            {letter.date.trim() && <p className="pt-2">{letter.date}</p>}
            <p>{salutation(letter)}</p>
            {body(letter).map((para, i) => (
              <p key={i}>{highlight(para)}</p>
            ))}
            <p>{signOff(letter)}</p>
            <p className="pt-3">{letter.name}</p>
          </div>
          <p className="text-xs text-muted-foreground">
            Read{" "}
            <Link href="/course/cover-letters" className="text-brand">
              how to write a cover letter
            </Link>{" "}
            and{" "}
            <Link href="/course/why-this-apprenticeship" className="text-brand">
              how to explain why you want the role
            </Link>
            .
          </p>
        </div>
      </div>
    </PageShell>
  );
}

/** Fills in the company and title, and refreshes any example paragraphs not yet edited. */
function withRole(prev: CoverLetter, o: RoleOption): CoverLetter {
  const before = exampleParagraphs(prev.company, prev.role);
  const after = exampleParagraphs(o.company, o.title);
  const paragraphs = Object.fromEntries(
    PARAGRAPHS.map(({ key }) => [key, prev[key] === before[key] ? after[key] : prev[key]]),
  ) as Pick<CoverLetter, ParagraphKey>;
  return { ...prev, company: o.company, role: o.title, ...paragraphs };
}

/** Highlights [placeholders] in the preview so they're easy to spot. */
function highlight(text: string) {
  return text.split(/(\[[^\]]+\])/g).map((part, i) =>
    part.startsWith("[") && part.endsWith("]") ? (
      <mark key={i} className="rounded bg-amber-200 px-0.5 text-[#111]">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function Panel({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Card size="sm"><CardContent><section className="space-y-3">
      <h2 className="px-1 text-base font-semibold">{title}</h2>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {children}
    </section></CardContent></Card>
  );
}

function Field({
  label,
  value,
  onChange,
  className,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
}) {
  return (
    <label className={cn("grid gap-1.5", className)}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
