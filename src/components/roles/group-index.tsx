"use client";

import { GraduationCapIcon, SearchIcon } from "lucide-react";
import Link from "@/components/site/link";
import { useState } from "react";

import { CompanyLogo } from "@/components/roles/company-logo";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { plural } from "@/lib/format";

export type GroupIndexItem = { href: string; name: string; count: number; logoUrl: string | null; detail: string };

/** A searchable grid of employers or universities, linking to each one's page. */
export function GroupIndex({ items, kind }: { items: GroupIndexItem[]; kind: "employer" | "university" }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? items.filter((i) => `${i.name} ${i.detail}`.toLowerCase().includes(q)) : items;
  const noun = kind === "employer" ? "employer" : "university or provider";
  const nouns = kind === "employer" ? "employers" : "universities and providers";

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-96">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={kind === "employer" ? "Search employers" : "Search universities and providers"}
            aria-label={kind === "employer" ? "Search employers" : "Search universities and providers"}
            className="h-10 pl-9"
          />
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {shown.length === 1 ? `1 ${noun}` : `${shown.length} ${nouns}`}
        </p>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-4xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          No {nouns} match “{query}”.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              className="group block h-full"
            ><Card size="sm" className="h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-lg dark:group-hover:ring-brand/40"><CardContent className="flex min-w-0 items-center gap-3">
              {kind === "employer" ? (
                <CompanyLogo src={i.logoUrl} name={i.name} size="sm" />
              ) : (
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground transition-colors group-hover:text-brand">
                  <GraduationCapIcon className="size-4" aria-hidden />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium transition-colors group-hover:text-brand">{i.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{i.detail}</span>
              </span>
              <span className="text-sm text-muted-foreground tabular-nums" aria-label={plural(i.count, "role")}>
                {i.count}
              </span>
            </CardContent></Card></Link>
          ))}
        </div>
      )}
    </div>
  );
}
