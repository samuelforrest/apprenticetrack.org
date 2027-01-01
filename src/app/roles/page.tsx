import type { Metadata } from "next";
import { Suspense } from "react";

import { BrowseLinks } from "@/components/roles/browse-links";
import { Directory, DirectoryFallback } from "@/components/roles/directory";
import { getRoles, serverToday, toSummary } from "@/lib/roles";
import { PageHeader, PageShell } from "@/components/site/page-header";

export const metadata: Metadata = {
  title: "Degree apprenticeships in the UK",
  description: "Search UK Level 6 and 7 degree apprenticeships in one place, with salaries and closing dates.",
  alternates: { canonical: "/roles", types: { "application/rss+xml": "/feed.xml", "text/markdown": "/roles.md" } },
};

export default function RolesPage() {
  const summaries = getRoles().map(toSummary);
  const buildDay = serverToday();
  return (
    <PageShell>
      <PageHeader
        title="Degree apprenticeships"
        description="Level 6 and 7 apprenticeships across the UK: a full degree, a salary and no tuition fees."
      />
      {/* useSearchParams needs a Suspense boundary so the page can pre-render. */}
      <Suspense fallback={<DirectoryFallback roles={summaries} buildDay={buildDay} />}>
        <Directory roles={summaries} buildDay={buildDay} />
      </Suspense>
      <BrowseLinks />
    </PageShell>
  );
}
