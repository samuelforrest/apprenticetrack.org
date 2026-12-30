import { BanknoteIcon, CalendarIcon, MapPinIcon } from "lucide-react";
import Link from "@/components/site/link";

import { CompanyLogo } from "@/components/roles/company-logo";
import { DeadlineBadge } from "@/components/roles/deadline-badge";
import { SaveButton } from "@/components/roles/save-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, formatLocations, formatSalary } from "@/lib/format";
import type { RoleSummary } from "@/lib/types";

/** `date` picks which date the card leads with: the deadline (default) or when applications open. */
export function RoleCard({ role: o, date = "closes" }: { role: RoleSummary; date?: "closes" | "opens" }) {
  const href = `/roles/${o.id}`;
  return (
    <Card size="sm" className="group relative h-full transition-all hover:-translate-y-0.5 hover:shadow-lg dark:hover:ring-brand/40">
      <CardContent className="h-full">
      <article className="flex h-full flex-col gap-4">
      <div className="flex items-start gap-3">
        <CompanyLogo src={o.logoUrl} name={o.company} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 leading-snug font-semibold">
            {/* Stretched link: the whole card is clickable. */}
            <Link href={href} className="transition-colors group-hover:text-brand after:absolute after:inset-0 after:rounded-4xl">
              {o.title}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">{o.company}</p>
        </div>
        <SaveButton id={o.id} title={`${o.title} at ${o.company}`} icon />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Badge variant="secondary">Level {o.level}</Badge>
        <DeadlineBadge opens={o.opens} closes={o.closes} rolling={o.rolling} />
      </div>

      <dl className="grid gap-1.5 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <BanknoteIcon className="size-4 shrink-0" aria-hidden />
          <dt className="sr-only">Salary</dt>
          <dd>{formatSalary(o.salary, o.salaryMax, "Salary not published")}</dd>
        </div>
        <div className="flex items-center gap-2">
          <CalendarIcon className="size-4 shrink-0" aria-hidden />
          <dt className="sr-only">{date === "opens" ? "Opening date" : "Closing date"}</dt>
          <dd>
            {date === "opens"
              ? o.opens
                ? `Open from ${formatDate(o.opens)}`
                : "Opening date not published"
              : o.closes
                ? `Closes ${formatDate(o.closes)}`
                : o.rolling
                  ? "Rolling deadline"
                  : "Deadline not published"}
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <MapPinIcon className="size-4 shrink-0" aria-hidden />
          <dt className="sr-only">Locations</dt>
          <dd className="truncate">{formatLocations(o.locations, 2, "Location not published")}</dd>
        </div>
      </dl>
    </article>
      </CardContent>
    </Card>
  );
}
