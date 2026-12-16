import type { Metadata } from "next";
import { Suspense } from "react";

import { Directory } from "@/components/roles/directory";
import { getRoles, toSummary } from "@/lib/roles";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "All degree apprenticeships",
  description: "Search every UK Level 6 and 7 degree apprenticeship in one place, with salaries and closing dates.",
  alternates: { canonical: "/roles", types: { "application/rss+xml": "/feed.xml", "text/markdown": "/roles.md" } },
};

export default function RolesPage() {
  const summaries = getRoles().map(toSummary);
  return (
    <PageShell>
      <PageHeader
        title="All degree apprenticeships"
        description="Level 6 and 7 apprenticeships across the UK: a full degree, a salary and no tuition fees."
      />
      {/* useSearchParams needs a Suspense boundary so the rest of the page can pre-render.
          The fallback holds the space so the footer doesn't jump when the list appears. */}
      <Suspense
        fallback={
          <div className="flex min-h-screen flex-col gap-3">
            <Skeleton className="h-11 rounded-4xl" />
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-9 rounded-4xl" />)}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-56 rounded-3xl" />)}
            </div>
          </div>
        }
      >
        <Directory roles={summaries} />
      </Suspense>
    </PageShell>
  );
}
