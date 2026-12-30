"use client";

import { BookmarkIcon, CalendarPlusIcon, CheckIcon, LinkIcon, PlusIcon, Trash2Icon } from "lucide-react";
import Link from "@/components/site/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { copyText } from "@/components/ai/copy-button";
import { RoleCard } from "@/components/roles/role-card";
import { Tracker } from "@/components/roles/tracker";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { site } from "@/config/site";
import { useToday } from "@/lib/dates";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import { hasCalendarDates, rolesCalendar } from "@/lib/ics";
import { addSaved, clearSaved, useSaved } from "@/lib/saved";
import type { RoleSummary } from "@/lib/types";

// Open roles first, soonest deadline first; closed and undated after.
function byDeadline(today: string | null) {
  const key = (o: RoleSummary) => (o.closes && (!today || o.closes >= today) ? o.closes : "9999-12-31");
  return (a: RoleSummary, b: RoleSummary) => key(a).localeCompare(key(b)) || a.company.localeCompare(b.company);
}

function downloadCalendar(roles: RoleSummary[]) {
  const blob = new Blob([rolesCalendar(roles)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: "saved-deadlines.ics" });
  a.click();
  URL.revokeObjectURL(url);
}

function Grid({ roles }: { roles: RoleSummary[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {roles.map((o) => (
        <RoleCard key={o.id} role={o} />
      ))}
    </div>
  );
}

/** The shortlist kept in this browser, plus any list shared by link (/saved?ids=a,b). */
export function SavedList({ roles }: { roles: RoleSummary[] }) {
  const saved = useSaved();
  const today = useToday();
  const params = useSearchParams();
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<"cards" | "tracker">("cards");

  const byId = useMemo(() => new Map(roles.map((o) => [o.id, o])), [roles]);
  const sharedIds = useMemo(
    () => (params.get("ids") ?? "").split(",").filter((id) => byId.has(id)).slice(0, 100),
    [params, byId],
  );

  if (saved === null) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-52 rounded-xl" />
        ))}
      </div>
    );
  }

  const mine = saved.flatMap((id) => byId.get(id) ?? []).sort(byDeadline(today));
  const sharedNew = sharedIds.filter((id) => !saved.includes(id));
  const shared = sharedIds.flatMap((id) => byId.get(id) ?? []).sort(byDeadline(today));
  const datedCount = mine.filter(hasCalendarDates).length;

  const shareUrl = `${site.url}/saved?ids=${mine.map((o) => o.id).join(",")}`;

  return (
    <div className="space-y-10">
      {sharedIds.length > 0 && (
        <section aria-labelledby="shared" className="space-y-4">
          <Card size="sm" className="bg-brand/5 dark:ring-brand/30"><CardContent className="flex flex-col gap-3 bg-brand/5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 id="shared" className="font-semibold">Someone shared {plural(shared.length, "role")} with you</h2>
              <p className="text-sm text-muted-foreground">
                {sharedNew.length > 0
                  ? "Add them to your saved roles to keep them in this browser."
                  : "They're all in your saved roles already."}
              </p>
            </div>
            {sharedNew.length > 0 && (
              <Button onClick={() => addSaved(sharedNew)}>
                <PlusIcon />
                Save {sharedNew.length === shared.length ? "all" : `${sharedNew.length} new`}
              </Button>
            )}
          </CardContent></Card>
          <Grid roles={shared} />
        </section>
      )}

      <section aria-labelledby="mine" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 id="mine" className="text-xl font-semibold tracking-tight">
              {sharedIds.length > 0 ? "Your saved roles" : plural(mine.length, "saved role")}
            </h2>
            <p className="text-sm text-muted-foreground">Kept in this browser only. Nothing is sent to us.</p>
          </div>
          {mine.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={datedCount === 0} onClick={() => downloadCalendar(mine)}>
                <CalendarPlusIcon />
                Add {datedCount === 1 ? "deadline" : "all deadlines"} to calendar
              </Button>
              <Button variant="outline" onClick={async () => setCopied(await copyText(shareUrl))}>
                {copied ? <CheckIcon /> : <LinkIcon />}
                {copied ? "Link copied" : "Copy link to list"}
              </Button>
              <Button
                variant="ghost"
                className="text-muted-foreground"
                onClick={() => {
                  if (window.confirm(`Remove all ${mine.length} saved roles?`)) clearSaved();
                }}
              >
                <Trash2Icon />
                Clear
              </Button>
            </div>
          )}
        </div>

        {mine.length === 0 ? (
          <div className="rounded-4xl border border-dashed p-10 text-center">
            <BookmarkIcon className="mx-auto size-6 text-muted-foreground" aria-hidden />
            <p className="mt-3 font-medium">Nothing saved yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Use the bookmark on any role to build a shortlist, then add every deadline to your calendar at once.
            </p>
            <Button className="mt-4" nativeButton={false} render={<Link href="/roles" />}>
              Browse roles
            </Button>
          </div>
        ) : (
          <>
            <div className="inline-grid grid-cols-2 gap-1 rounded-lg border bg-card p-1" role="tablist" aria-label="View">
              {(["cards", "tracker"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={cn("rounded-md px-4 py-1.5 text-sm text-muted-foreground", view === v && "bg-muted font-medium text-foreground")}
                >
                  {v === "cards" ? "Roles" : "Track applications"}
                </button>
              ))}
            </div>
            {view === "cards" ? <Grid roles={mine} /> : <Tracker roles={mine} />}
          </>
        )}
      </section>
    </div>
  );
}
