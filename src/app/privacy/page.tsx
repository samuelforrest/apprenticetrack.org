import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/site/page-header";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${site.name} collects when you use the site, what it doesn't, and who handles the data.`,
  alternates: { canonical: "/privacy" },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="space-y-3 leading-7 text-muted-foreground [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <PageShell>
      <PageHeader title="Privacy" description="What we collect, what we don't, and who handles it." />
      <div className="mx-auto max-w-2xl space-y-8">
        <Section title="What we collect">
          <p>
            We count page views to see which pages are useful. There are no cookies, no accounts and no recordings of
            what you do. Each page view may include:
          </p>
          <ul>
            <li>the time, the page address, including any search or filters in it, and the site you came from</li>
            <li>your browser, operating system and device type</li>
            <li>your approximate location, such as your city</li>
          </ul>
          <p>
            To count visitors without cookies, each visit is given a code worked out from your browser&apos;s request.
            It&apos;s discarded after 24 hours.
          </p>
        </Section>
        <Section title="Who handles the data">
          <p>
            We use{" "}
            <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">
              Vercel Web Analytics
            </a>
            , from the company that hosts this site. We use it only to improve the site. We don&apos;t sell the data or
            use it for ads.
          </p>
        </Section>
        <Section title="Questions">
          <p>
            You can{" "}
            <a href={`${site.repoUrl}/issues`} target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">
              ask on GitHub
            </a>
            , but issues there are public, so don&apos;t include personal details. You can also complain to the{" "}
            <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">
              Information Commissioner&apos;s Office
            </a>
            .
          </p>
        </Section>
      </div>
    </PageShell>
  );
}
