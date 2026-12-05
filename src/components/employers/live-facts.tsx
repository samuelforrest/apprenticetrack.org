"use client";

import { useToday } from "@/lib/dates";
import { formatDate } from "@/lib/format";

type Dates = { opens: string | null; closes: string | null };

/** Open now, opening soon and the next deadline: these depend on today's date, so they're worked out in the browser. */
export function LiveFacts({ roles }: { roles: Dates[] }) {
  const today = useToday();
  if (!today) {
    return (
      <>
        <Fact label="Open now">…</Fact>
        <Fact label="Next deadline">…</Fact>
      </>
    );
  }
  const open = roles.filter((o) => (!o.opens || o.opens <= today) && (!o.closes || o.closes >= today));
  const soon = roles.filter((o) => o.opens && o.opens > today);
  const next = roles
    .flatMap((o) => (o.closes && o.closes >= today ? [o.closes] : []))
    .sort()[0];
  return (
    <>
      <Fact label="Open now">
        {open.length} of {roles.length}
        {soon.length > 0 && <span className="block text-muted-foreground">{soon.length} opening soon</span>}
      </Fact>
      <Fact label="Next deadline">{next ? formatDate(next) : "None listed"}</Fact>
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}
