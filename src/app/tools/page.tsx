import { ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader, PageShell } from "@/components/site/page-header";
import { ALL_TOOLS, type Tool } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Free tools and hubs",
  description:
    "Free tools for degree apprenticeship applications: company and university hubs, salary insights, CV builder and CV check, cover letter builder, practice tests, assessment games, video interview practice, AI career coach, application tracker and open data. No sign-up.",
  alternates: { canonical: "/tools" },
};

function ToolCard({ href, title, description, icon: Icon, external }: Tool) {
  const className =
    "group flex items-start gap-4 rounded-xl border bg-card p-5 transition-colors hover:bg-muted/50";
  const body = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-primary">
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <span className="min-w-0 flex-1 space-y-1">
        <span className="block font-semibold tracking-tight group-hover:text-primary">{title}</span>
        <span className="block text-sm text-muted-foreground">{description}</span>
      </span>
      <ChevronRightIcon className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden />
    </>
  );
  return external ? (
    <a href={href} className={className}>{body}</a>
  ) : (
    <Link href={href} className={className}>{body}</Link>
  );
}

export default function ToolsPage() {
  return (
    <PageShell>
      <PageHeader
        title="Tools"
        description="Everything beyond the role list. All free, no account, and your work stays in your browser."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_TOOLS.map((tool) => (
          <ToolCard key={tool.href} {...tool} />
        ))}
      </div>
    </PageShell>
  );
}
