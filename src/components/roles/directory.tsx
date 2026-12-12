"use client";

import { BookmarkIcon, ChevronDownIcon, SearchIcon, XIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { AlertsMenu } from "@/components/roles/alerts-menu";
import { RoleCard } from "@/components/roles/role-card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { githubNewIssueUrl } from "@/config/site";
import { useToday } from "@/lib/dates";
import { matchesFilters, parseFilters } from "@/lib/filter";
import { plural } from "@/lib/format";
import { useSaved } from "@/lib/saved";
import { LEVELS, SECTORS } from "@/lib/taxonomy";
import type { RoleSummary } from "@/lib/types";

const SORTS = [
  { value: "deadline", label: "Closing soonest" },
  { value: "opened", label: "Recently opened" },
  { value: "salary", label: "Highest salary" },
  { value: "company", label: "Company A to Z" },
];

type Option = { value: string; label: string };

// A real <select>, so phones show their own picker (the iOS wheel, Android's sheet) and
// desktops their own menu. Styled to match the other inputs; the menu itself is the system's.
export function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative min-w-0">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        // text-base on phones stops iOS zooming in when the picker opens.
        className="h-9 w-full min-w-0 cursor-pointer appearance-none truncate rounded-lg border border-input bg-transparent py-1 pr-8 pl-2.5 text-base transition-colors outline-none hover:bg-input/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:h-8 md:text-sm dark:bg-input/30"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
    </div>
  );
}

/**
 * Searchable, filterable list of roles. Filters live in the URL so
 * results can be shared and survive the back button.
 */
export function Directory({ roles }: { roles: RoleSummary[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const today = useToday();

  // Validated filters from the URL; these also drive the alert feeds.
  const filters = parseFilters(params);
  const { level, sector, location } = filters;
  const sort = params.get("sort") ?? "deadline";
  const includeClosed = params.get("closed") === "1";
  // Saved only: the shortlist kept in this browser, closed roles included so nothing goes missing.
  const savedOnly = params.get("saved") === "1";
  const saved = useSaved();

  // The search box updates instantly; the URL catches up after a short pause.
  const [query, setQuery] = useState(params.get("q") ?? "");

  const setParam = (key: string, value: string | null) => {
    // Read the live URL, not the render-time snapshot, so the delayed search
    // update can't undo a filter chosen in the meantime.
    const next = new URLSearchParams(window.location.search);
    if (value === null || value === "" || value === "all") next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  useEffect(() => {
    const id = setTimeout(() => {
      const current = new URLSearchParams(window.location.search).get("q") ?? "";
      if (current !== query.trim()) setParam("q", query.trim());
    }, 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the query should trigger a URL write
  }, [query]);

  const locationOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of roles) for (const l of o.locations) counts.set(l, (counts.get(l) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([l, n]) => ({ value: l, label: `${l} (${n})` }));
  }, [roles]);

  const results = useMemo(() => {
    // The search box is ahead of the URL while typing, so match on its live value.
    const live = { q: query.trim(), level, sector, location };
    const savedIds = new Set(saved ?? []);
    const items = roles.filter((o) => {
      if (savedOnly) return savedIds.has(o.id) && matchesFilters(o, live);
      if (!includeClosed && today && o.closes && o.closes < today) return false;
      return matchesFilters(o, live);
    });

    const byCompany = (a: RoleSummary, b: RoleSummary) =>
      a.company.localeCompare(b.company) || a.title.localeCompare(b.title);
    switch (sort) {
      case "salary":
        return items.sort((a, b) => (b.salary ?? -1) - (a.salary ?? -1) || byCompany(a, b));
      case "company":
        return items.sort(byCompany);
      case "opened": {
        // Already open, newest first; then opening later, soonest first; then no published date.
        const rank = (o: RoleSummary) => (!o.opens ? 2 : today && o.opens > today ? 1 : 0);
        return items.sort((a, b) => {
          const ra = rank(a);
          const rb = rank(b);
          if (ra !== rb) return ra - rb;
          if (ra === 0) return b.opens!.localeCompare(a.opens!) || byCompany(a, b);
          if (ra === 1) return a.opens!.localeCompare(b.opens!) || byCompany(a, b);
          return byCompany(a, b);
        });
      }
      default: {
        // Open roles with a known deadline first, soonest first; then everything else.
        const key = (o: RoleSummary) =>
          o.closes && (!today || o.closes >= today) ? o.closes : "9999-12-31";
        return items.sort((a, b) => key(a).localeCompare(key(b)) || byCompany(a, b));
      }
    }
    }, [roles, query, level, sector, location, includeClosed, savedOnly, saved, sort, today]);

  const filtersActive = query !== "" || level !== "all" || sector !== "all" || location !== "all";

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by role, company, sector or city"
            aria-label="Search roles"
            className="h-11 pl-9 text-base md:text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          <FilterSelect
            label="Level"
            value={level}
            onChange={(v) => setParam("level", v)}
            options={[
              { value: "all", label: "All levels" },
              ...LEVELS.map((l) => ({ value: String(l.id), label: `${l.label} (${l.qualification.toLowerCase()})` })),
            ]}
          />
          <FilterSelect
            label="Sector"
            value={sector}
            onChange={(v) => setParam("sector", v)}
            options={[{ value: "all", label: "All sectors" }, ...SECTORS.map((s) => ({ value: s, label: s }))]}
          />
          <FilterSelect
            label="Location"
            value={location}
            onChange={(v) => setParam("location", v)}
            options={[{ value: "all", label: "All locations" }, ...locationOptions]}
          />
          <FilterSelect label="Sort" value={sort} onChange={(v) => setParam("sort", v === "deadline" ? null : v)} options={SORTS} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox
              id="include-closed"
              checked={includeClosed}
              onCheckedChange={(checked) => setParam("closed", checked ? "1" : null)}
            />
            <Label htmlFor="include-closed" className="font-normal text-muted-foreground">
              Show closed
            </Label>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {plural(results.length, "role", "roles")}
            </p>
            <Button
              variant={savedOnly ? "default" : "outline"}
              size="sm"
              aria-pressed={savedOnly}
              onClick={() => setParam("saved", savedOnly ? null : "1")}
            >
              <BookmarkIcon data-icon="inline-start" className={savedOnly ? "fill-current" : undefined} />
              Saved{saved && saved.length > 0 ? ` (${saved.length})` : ""}
            </Button>
            <AlertsMenu filters={filters} />
          </div>
        </div>
      </div>

      {results.length === 0 && savedOnly ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <p className="font-medium">{saved && saved.length > 0 ? "None of your saved roles match" : "No saved roles yet"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {saved && saved.length > 0
              ? "Try clearing the search or filters."
              : "Tap the bookmark on any role to save it here. Saved roles stay in this browser."}
          </p>
          <Button variant="outline" className="mt-4" onClick={() => setParam("saved", null)}>
            Show all roles
          </Button>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <p className="font-medium">Nothing matches yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a broader search, or tell us about a role we&apos;re missing.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {filtersActive && (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  router.replace(pathname, { scroll: false });
                }}
              >
                <XIcon />
                Clear filters
              </Button>
            )}
            <Button nativeButton={false} render={<a href={githubNewIssueUrl("add-role.yml")} target="_blank" rel="noopener noreferrer" />}>
              Suggest a role
            </Button>
          </div>
        </div>
      ) : (
        <section aria-labelledby="results-heading">
        <h2 id="results-heading" className="sr-only">Results</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((o) => (
            <RoleCard key={o.id} role={o} date={sort === "opened" ? "opens" : "closes"} />
          ))}
        </div>
        </section>
      )}
    </div>
  );
}
