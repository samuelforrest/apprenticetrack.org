import { Building2Icon, GraduationCapIcon, SparklesIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Directory } from "@/components/roles/directory";
import { getRoles, toSummary } from "@/lib/roles";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";

const BROWSE = [
  { href: "/employers", label: "By employer", icon: Building2Icon },
  { href: "/universities", label: "By university", icon: GraduationCapIcon },
  { href: "/recent", label: "Recently added", icon: SparklesIcon },
];

export const metadata: Metadata = {
  title: "All degree apprenticeships",
  description: "Search every UK Level 6 and 7 degree apprenticeship in one place, with salaries and closing dates.",
  alternates: { canonical: "/roles", types: { "application/rss+xml": "/feed.xml" } },
};

export default function RolesPage() {
  const summaries = getRoles().map(toSummary);
  return (
    <PageShell>
      <PageHeader
        title="All degree apprenticeships"
        description="Level 6 and 7 apprenticeships across the UK: a full degree, a salary and no tuition fees."
        actions={BROWSE.map(({ href, label, icon: Icon }) => (
          <Button key={href} variant="outline" size="sm" nativeButton={false} render={<Link href={href} />}>
            <Icon data-icon="inline-start" />
            {label}
          </Button>
        ))}
      />
      {/* useSearchParams needs a Suspense boundary so the rest of the page can pre-render. */}
      <Suspense>
        <Directory roles={summaries} />
      </Suspense>
    </PageShell>
  );
}
