import type { Metadata } from "next";

import { CookieChoice } from "@/components/site/cookie-consent";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy and cookies",
  description: `What ${site.name} collects when you use the site, what it never collects, and how to change your cookie choice.`,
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
      <PageHeader title="Privacy and cookies" description="What we collect, what we don't, and how to change your mind." />
      <div className="mx-auto max-w-2xl space-y-8">
        <Section title="Your cookie choice">
          <CookieChoice />
        </Section>
        <Section title="What stays in your browser">
          <p>
            What you enter in the CV builder, cover letter builder, interview practice, career coach and practice tests is
            not sent to us or recorded. Your saved roles, notes and scores are stored in your browser.
          </p>
        </Section>
        <Section title="What we count for everyone">
          <p>
            We count page views to see which pages are useful. This uses no cookies and stores nothing in your browser
            except choices you make, such as cookies or the full site. Each page view includes:
          </p>
          <ul>
            <li>the page address, including any search or filters in it, and the site you came from</li>
            <li>your browser, device type, screen size, language and time zone</li>
            <li>your IP address, which is used to estimate your location and tell visits apart</li>
          </ul>
        </Section>
        <Section title="What we collect if you accept cookies">
          <p>
            Cookies and browser storage let us tell when the same browser comes back. We may also record visits to the
            home page, role listings, courses and guides: what was on screen, clicks, scrolling and mouse movement.
            Text boxes are hidden in recordings, but what you search for can still show in the page address or results.
          </p>
          <p>
            We never record the CV, cover letter, interview, career coach, saved roles, personality, practice test or game
            pages. If you decline later, recording stops and we go back to counting page views without cookies.
          </p>
        </Section>
        <Section title="Who handles the data">
          <p>
            We use{" "}
            <a href="https://posthog.com/privacy" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">
              PostHog
            </a>{" "}
            for analytics, with data stored in the EU. We use it only to improve the site. We don&apos;t sell it or use it
            for ads.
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
