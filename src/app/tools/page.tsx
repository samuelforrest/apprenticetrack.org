import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/site/page-header";
import { ToolsGrid } from "@/components/site/tools-grid";

export const metadata: Metadata = {
  title: "Free tools for degree apprenticeship applications",
  description: "Build your CV and cover letter, practise online tests and video interviews, and track deadlines. Free, with no sign-up.",
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
  return (
    <PageShell>
      <PageHeader title="Free tools" description="From finding a role to passing the assessment centre." />
      <ToolsGrid />
    </PageShell>
  );
}
