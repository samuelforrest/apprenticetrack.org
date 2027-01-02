import { CodeXmlIcon, ExternalLinkIcon, PlusIcon } from "lucide-react";
import type { Metadata } from "next";

import { BackLink } from "@/components/site/back-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { githubNewIssueUrl, site } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `What ${site.name} is, where to find the source code, and how employers can list their degree apprenticeships for free.`,
  alternates: { canonical: "/about", types: { "text/markdown": "/about.md" } },
};

export default function AboutPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <div>
        <BackLink />
      </div>

      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">About {site.name}</h1>
        <p className="text-muted-foreground">
          {site.name} is a free directory of UK degree apprenticeships at Level 6 and 7, with salaries, closing dates
          and entry requirements in one place. There are no ads, paywalls or sign-ups.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Open source</h2>
          </CardTitle>
          <CardDescription>
            The code and every listing are public on GitHub. Anyone can add a role, fix a mistake or suggest an
            improvement.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={site.repoUrl} target="_blank" rel="noopener noreferrer" />}
          >
            <CodeXmlIcon data-icon="inline-start" />
            View on GitHub
            <ExternalLinkIcon data-icon="inline-end" />
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2>For companies</h2>
          </CardTitle>
          <CardDescription>
            Promote your degree apprenticeships to students who are looking for one. Listing is free.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>Each role gets its own page, with an Apply button that goes straight to your careers site.</li>
            <li>Roles must be Level 6 or 7 apprenticeships in the UK, offered directly by the employer.</li>
            <li>Send us the link to your official page. We check the details against it before publishing.</li>
          </ul>
        </CardContent>
        <CardFooter className="flex-wrap gap-2">
          <Button
            nativeButton={false}
            render={<a href={githubNewIssueUrl("add-role.yml")} target="_blank" rel="noopener noreferrer" />}
          >
            <PlusIcon data-icon="inline-start" />
            List an apprenticeship
          </Button>
          <p className="text-muted-foreground">Opens a short form on GitHub. You&apos;ll need a free account.</p>
        </CardFooter>
      </Card>
    </div>
  );
}
