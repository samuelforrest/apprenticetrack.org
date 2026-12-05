import { ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader, PageShell } from "@/components/site/page-header";
import { COURSE_TOOL, TOOLS } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Free application tools",
  description:
    "Free tools for degree apprenticeship applications: CV builder and CV check, cover letter builder, practice tests, assessment games, personality questionnaire, video interview practice, AI career coach and application tracker. No sign-up.",
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
  return (
    <PageShell>
      <PageHeader
        title="Application tools"
        description="Everything you need to apply, all free with no account. Your work stays in your browser: nothing is uploaded to us."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[...TOOLS, COURSE_TOOL].map(({ href, title, description, icon: Icon }) => (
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
    </PageShell>
  );
}
