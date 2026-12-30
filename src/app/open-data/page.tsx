import { BracesIcon, DownloadIcon, FileSpreadsheetIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/site/link";

import { PageHeader, PageShell } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { site } from "@/config/site";
import { getRoles } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Open data: download every degree apprenticeship",
  description:
    "Download every UK degree apprenticeship listing as CSV or JSON: employer, salary, location, level, opening and closing dates. Free and open.",
  alternates: { canonical: "/open-data" },
};

export default function OpenDataPage() {
  const count = getRoles().length;
  const downloads = [
    {
      href: "/roles.csv",
      file: "roles.csv",
      title: "CSV",
      body: "Opens in Excel, Google Sheets or Numbers. Best for sorting, filtering and your own analysis.",
      icon: FileSpreadsheetIcon,
    },
    {
      href: "/roles.json",
      file: "roles.json",
      title: "JSON",
      body: "For developers: every field, ready to use in your own app or script.",
      icon: BracesIcon,
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Open data"
        description={`Download all ${count} degree apprenticeship listings, including closed ones: employer, salary, locations, level, entry requirements and dates. Updated whenever a listing changes.`}
      />

      <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-2">
        {downloads.map(({ href, file, title, body, icon: Icon }) => (
          <Card size="sm" key={href}><CardContent className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-brand">
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <div className="space-y-1">
                <h2 className="font-semibold tracking-tight">{title}</h2>
                <p className="text-sm text-muted-foreground">{body}</p>
              </div>
            </div>
            <Button className="mt-auto" nativeButton={false} render={<a href={href} download={file} />}>
              <DownloadIcon data-icon="inline-start" /> Download {title}
            </Button>
          </CardContent></Card>
        ))}
      </div>

      <div className="mx-auto max-w-2xl space-y-3 text-center text-sm text-muted-foreground">
        <p>
          The data is licensed under the{" "}
          <a href={`${site.repoUrl}/blob/main/LICENSE`} className="text-brand hover:underline" target="_blank" rel="noopener noreferrer">
            AGPL-3.0
          </a>
          , like the rest of {site.name}. Every listing links to its official source, but always check the employer&apos;s own page before
          applying.
        </p>
        <p>
          Want to fix or add a listing? <a href={`${site.repoUrl}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">Here&apos;s how</a>.
          Building with AI? See <Link href="/ai" className="text-brand hover:underline">Use with AI</Link>.
        </p>
        <Button variant="outline" size="sm" nativeButton={false} render={<a href={site.repoUrl} target="_blank" rel="noopener noreferrer" />}>
          Source on GitHub
        </Button>
      </div>
    </PageShell>
  );
}
