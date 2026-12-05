import {
  BookmarkIcon,
  BrainIcon,
  ChevronRightIcon,
  FileTextIcon,
  GraduationCapIcon,
  MailIcon,
  MessageCircleIcon,
  VideoIcon,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader, PageShell } from "@/components/site/page-header";

export const metadata: Metadata = {
  title: "Free application tools",
  description:
    "Free tools for degree apprenticeship applications: CV builder and CV check, cover letter builder, video interview practice, personality questionnaire, AI career coach and application tracker. No sign-up.",
  alternates: { canonical: "/tools" },
};

const TOOLS: { href: string; title: string; description: string; icon: LucideIcon }[] = [
  { href: "/cv", title: "CV builder and CV check", description: "Start from an example for your route, choose a layout, and get your CV scored out of 100 with suggested rewrites.", icon: FileTextIcon },
  { href: "/cover-letter", title: "Cover letter builder", description: "Write a tailored cover letter paragraph by paragraph, with guidance and live checks.", icon: MailIcon },
  { href: "/interview", title: "Video interview practice", description: "Answer timed questions on camera, then watch back with a transcript and instant feedback.", icon: VideoIcon },
  { href: "/tests/personality", title: "Personality questionnaire", description: "Practise the work-style questionnaires employers use, and see your profile across five traits.", icon: BrainIcon },
  { href: "/coach", title: "AI career coach", description: "Mock interviews, CV feedback and application plans from Claude or ChatGPT, briefed with real listings.", icon: MessageCircleIcon },
  { href: "/saved", title: "Application tracker", description: "Save roles and track each application from first draft to offer, with notes.", icon: BookmarkIcon },
  { href: "/course", title: "The course", description: "Short lessons on every stage of applying, in order, with your progress saved.", icon: GraduationCapIcon },
];

export default function ToolsPage() {
  return (
    <PageShell>
      <PageHeader
        title="Application tools"
        description="Everything you need to apply, all free with no account. Your work stays in your browser: nothing is uploaded to us."
      />
      <div className="mx-auto grid max-w-4xl gap-3 sm:grid-cols-2">
        {TOOLS.map(({ href, title, description, icon: Icon }) => (
          <Link key={href} href={href} className="group flex items-start gap-4 rounded-xl border bg-card p-5 transition-colors hover:bg-muted/50">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-primary">
              <Icon className="size-[18px]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 space-y-1">
              <span className="block font-semibold tracking-tight group-hover:text-primary">{title}</span>
              <span className="block text-sm text-muted-foreground">{description}</span>
            </span>
            <ChevronRightIcon className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden />
          </Link>
        ))}
      </div>
      <p className="mx-auto max-w-2xl text-center text-sm text-muted-foreground">
        Looking for practice tests? Try{" "}
        <Link href="/tests" className="text-primary">
          numerical, verbal, logical and situational judgement tests
        </Link>{" "}
        and{" "}
        <Link href="/tests/games" className="text-primary">
          game-based assessments
        </Link>
        .
      </p>
    </PageShell>
  );
}
