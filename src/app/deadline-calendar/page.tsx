import { CalendarIcon, DownloadIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/site/link";

import { CopyButton } from "@/components/ai/copy-button";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Degree apprenticeship deadline calendar",
  description:
    "Every degree apprenticeship opening date and closing date in Google Calendar, Apple Calendar or Outlook. Updates on its own. Free, no sign-up.",
  alternates: { canonical: "/deadline-calendar" },
};

const calendarUrl = `${site.url}/calendar.ics`;
const webcalUrl = calendarUrl.replace(/^https?:/, "webcal:");
const googleUrl = `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcalUrl)}`;

const STEPS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Subscribe",
    body: "Add the calendar to Google, Apple or Outlook. Your calendar app checks for new roles and changed deadlines on its own, so you never miss one.",
  },
  {
    title: "Or download once",
    body: "Get a file of every date as it is today and import it into any calendar. It won't update, so download again later for new roles.",
  },
  {
    title: "Only want some roles?",
    body: (
      <>
        <Link href="/roles" className="text-brand hover:underline">Search or filter roles</Link>, then use Get alerts on the results
        for a calendar of just those roles.
      </>
    ),
  },
];

export default function DeadlineCalendarPage() {
  return (
    <PageShell>
      <PageHeader
        title="Deadline calendar"
        description="Every degree apprenticeship opening and closing date, in your own calendar. No account or email needed."
        actions={
          <>
            <Button size="lg" nativeButton={false} render={<a href={googleUrl} target="_blank" rel="noopener noreferrer" />}>
              <CalendarIcon data-icon="inline-start" /> Add to Google Calendar
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<a href={webcalUrl} />}>
              <CalendarIcon data-icon="inline-start" /> Add to Apple or Outlook
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<a href="/calendar.ics" download="deadlines.ics" />}>
              <DownloadIcon data-icon="inline-start" /> Download .ics
            </Button>
          </>
        }
      />

      <div className="mx-auto grid max-w-4xl gap-3 md:grid-cols-3">
        {STEPS.map((s) => (
          <Card size="sm" key={s.title}><CardContent className="space-y-1">
            <h2 className="font-semibold tracking-tight">{s.title}</h2>
            <p className="text-sm text-muted-foreground">{s.body}</p>
          </CardContent></Card>
        ))}
      </div>

      <div className="mx-auto flex max-w-2xl flex-col items-center gap-2 text-center text-sm text-muted-foreground">
        <p>Using another calendar app? Subscribe to this link:</p>
        <div className="flex max-w-full items-center gap-2">
          <code className="truncate rounded-md border bg-card px-2 py-1">{calendarUrl}</code>
          <CopyButton text={calendarUrl} />
        </div>
      </div>
    </PageShell>
  );
}
