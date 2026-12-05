import type { Metadata } from "next";
import { Suspense } from "react";

import { SavedList } from "@/components/roles/saved-list";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { getRoles, toSummary } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Saved roles and application tracker",
  description: "Your shortlist of degree apprenticeships, kept in your browser. No account needed.",
  alternates: { canonical: "/saved" },
  // Personal to each browser, so there's nothing for search engines here.
  robots: { index: false },
};

export default function SavedPage() {
  return (
    <PageShell>
      <PageHeader
        title="Saved roles"
        description="Your shortlist, with every deadline in one place, and a tracker for each application from first draft to offer. No account: it lives in this browser, and you can share the list as a link."
      />
      {/* useSearchParams (shared lists) needs a Suspense boundary so the page can pre-render. */}
      <Suspense>
        <SavedList roles={getRoles().map(toSummary)} />
      </Suspense>
    </PageShell>
  );
}
