"use client";

import { BookmarkIcon, ChevronDownIcon, SearchXIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { AlertsMenu } from "@/components/roles/alerts-menu";
import { RoleCard } from "@/components/roles/role-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Label } from "@/components/ui/label";
import { githubNewIssueUrl } from "@/config/site";
import { useToday } from "@/lib/dates";
import { matchesFilters, parseFilters } from "@/lib/filter";
import { plural } from "@/lib/format";
import { DISTANCES, hasCoordinates } from "@/lib/places";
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
        className="h-9 w-full min-w-0 cursor-pointer appearance-none truncate rounded-4xl border border-transparent bg-input/50 py-1 pr-9 pl-3.5 text-base transition-colors outline-none hover:bg-input/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 md:text-sm"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
    </div>
  );
}

/** `children` sit between the search bar and the filters. */
type DirectoryProps = { roles: RoleSummary[]; buildDay: string; children?: ReactNode };

const PAGE_SIZE = 60;
const NO_PARAMS = new URLSearchParams();

/**
 * Searchable, filterable list of roles. Filters live in the URL so
 * results can be shared and survive the back button.
 */
export function Directory(props: DirectoryProps) {
  return <DirectoryView {...props} params={useSearchParams()} />;
}

/**
 * The directory with no filters set. It's the Suspense fallback for Directory, so the
 * pre-rendered page holds real links to roles instead of a skeleton.
 */
export function DirectoryFallback(props: DirectoryProps) {
  return <DirectoryView {...props} params={NO_PARAMS} />;
}

function DirectoryView({ roles, buildDay, params, children }: DirectoryProps & { params: { get(key: string): string | null } }) {
  const router = useRouter();
  const pathname = usePathname();
  const today = useToday() ?? buildDay;

  // Validated filters from the URL; these also drive the alert feeds.
  const filters = parseFilters(params);
  const { level, sector, location, within } = filters;
  const sort = params.get("sort") ?? "deadline";
  const includeClosed = params.get("closed") === "1";
  // Saved only: the shortlist kept in this browser, closed roles included so nothing goes missing.
  const savedOnly = params.get("saved") === "1";
  // How many cards are shown. In the URL so the back button returns to the same place in the list.
  const show = Math.max(PAGE_SIZE, Math.min(Number(params.get("show")) || 0, roles.length));
  const saved = useSaved();

  // The search box updates instantly; the URL catches up after a short pause.
  const [query, setQuery] = useState(params.get("q") ?? "");

  // The filters start hidden, unless the link already uses one.
  const [filtersOpen, setFiltersOpen] = useState(() =>
    ["level", "sector", "location", "sort", "closed", "saved"].some((key) => params.get(key)),
  );
  const resultsRef = useRef<HTMLDivElement>(null);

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

  // A distance only means something alongside a place, so clearing the place clears both.
  const setLocation = (value: string) => {
    if (value === "all" || !hasCoordinates(value)) setParam("within", null);
    setParam("location", value);
  };

  const locationOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of roles) for (const l of o.locations) counts.set(l, (counts.get(l) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([l, n]) => ({ value: l, label: `${l} (${n})` }));
  }, [roles]);

  const results = useMemo(() => {
    // The search box is ahead of the URL while typing, so match on its live value.
    const live = { q: query.trim(), level, sector, location, within };
    const savedIds = new Set(saved ?? []);
    const items = roles.filter((o) => {
      if (savedOnly) return savedIds.has(o.id) && matchesFilters(o, live);
      if (!includeClosed && o.closes && o.closes < today) return false;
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
        const rank = (o: RoleSummary) => (!o.opens ? 2 : o.opens > today ? 1 : 0);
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
          o.closes && o.closes >= today ? o.closes : "9999-12-31";
        return items.sort((a, b) => key(a).localeCompare(key(b)) || byCompany(a, b));
      }
    }
  }, [roles, query, level, sector, location, within, includeClosed, savedOnly, saved, sort, today]);

  const filtersActive = query !== "" || level !== "all" || sector !== "all" || location !== "all";

  const clearAll = () => {
    setQuery("");
    const next = new URLSearchParams(window.location.search);
    for (const key of ["q", "level", "sector", "location", "within"]) next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // The filters in force, each removable on its own.
  const activeChips = [
    query.trim() && { key: "q", label: `“${query.trim()}”`, clear: () => setQuery("") },
    level !== "all" && { key: "level", label: `Level ${level}`, clear: () => setParam("level", null) },
    sector !== "all" && { key: "sector", label: sector, clear: () => setParam("sector", null) },
    location !== "all" && { key: "location", label: within ? `Within ${within} miles of ${location}` : location, clear: () => setLocation("all") },
  ].filter((c): c is { key: string; label: string; clear: () => void } => Boolean(c));

  return (
    <div className="flex flex-col gap-8">
      {/* Results update while typing, so searching just moves down to them. */}
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          (document.activeElement as HTMLElement | null)?.blur();
          resultsRef.current?.scrollIntoView({ behavior: "smooth" });
        }}
        className="mx-auto flex w-full max-w-3xl items-center gap-2 rounded-full border border-input bg-card p-2 transition-colors focus-within:border-brand"
      >
        <input
          name="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Subject, job or employer"
          aria-label="Subject, job or employer"
          className="h-12 min-w-0 flex-1 rounded-full bg-transparent px-4 text-base outline-none placeholder:text-muted-foreground focus-visible:bg-input/40"
        />
        {/* Just the icon on phones, to leave room for typing. */}
        <Button
          type="button"
          variant="ghost"
          className="h-12 rounded-full px-4 text-base text-muted-foreground"
          aria-label={filtersOpen ? "Hide additional filters" : "Show additional filters"}
          title={filtersOpen ? "Hide additional filters" : "Show additional filters"}
          aria-expanded={filtersOpen}
          aria-controls="role-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontalIcon data-icon="inline-start" />
          <span className="hidden sm:inline">Filters</span>
        </Button>
        <Button type="submit" className="h-12 rounded-full px-6 text-base">
          Search
        </Button>
      </form>
      {/* Sets the search apart from the filters and roles below. */}
      <div className="mb-8 md:mb-16">{children}</div>
      <p className="sr-only" aria-live="polite">
        {plural(results.length, "role", "roles")}
      </p>
      <div className="flex flex-col gap-4" hidden={!filtersOpen && activeChips.length === 0}>
        <div id="role-filters" hidden={!filtersOpen}>
          <div className="flex flex-col gap-3">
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
                onChange={setLocation}
                options={[{ value: "all", label: "All locations" }, ...locationOptions]}
              />
              <FilterSelect label="Sort" value={sort} onChange={(v) => setParam("sort", v === "deadline" ? null : v)} options={SORTS} />
            </div>
            {location !== "all" && hasCoordinates(location) && (
              <div className="sm:w-64">
                <FilterSelect
                  label="Distance"
                  value={String(within)}
                  onChange={(v) => setParam("within", v === "0" ? null : v)}
                  options={[
                    { value: "0", label: `${location} only` },
                    ...DISTANCES.map((d) => ({ value: String(d), label: `Within ${d} miles of ${location}` })),
                  ]}
                />
              </div>
            )}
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
                <p className="text-sm text-muted-foreground" aria-hidden>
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
        </div>
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {activeChips.map((chip) => (
              <Badge
                key={chip.key}
                variant="secondary"
                render={<button type="button" onClick={chip.clear} aria-label={`Remove filter: ${chip.label}`} />}
                className="h-7 cursor-pointer gap-1 pr-2 pl-3 hover:bg-secondary/70"
              >
                {chip.label}
                <XIcon data-icon="inline-end" />
              </Badge>
            ))}
            <Button variant="link" size="sm" onClick={clearAll}>
              Clear all
            </Button>
          </div>
        )}
      </div>

      <div ref={resultsRef} className="scroll-mt-6">
      {results.length === 0 && savedOnly ? (
        <Empty className="rounded-4xl border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookmarkIcon />
            </EmptyMedia>
            <EmptyTitle>{saved && saved.length > 0 ? "None of your saved roles match" : "No saved roles yet"}</EmptyTitle>
            <EmptyDescription>
              {saved && saved.length > 0
                ? "Try clearing the search or filters."
                : "Tap the bookmark on any role to save it here. Saved roles stay in this browser."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => setParam("saved", null)}>
              Show all roles
            </Button>
          </EmptyContent>
        </Empty>
      ) : results.length === 0 ? (
        <Empty className="rounded-4xl border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle>Nothing matches yet</EmptyTitle>
            <EmptyDescription>Try a broader search, or tell us about a role we&apos;re missing.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row flex-wrap justify-center">
            {filtersActive && (
              <Button variant="outline" onClick={clearAll}>
                <XIcon data-icon="inline-start" />
                Clear filters
              </Button>
            )}
            <Button nativeButton={false} render={<a href={githubNewIssueUrl("add-role.yml")} target="_blank" rel="noopener noreferrer" />}>
              Suggest a role
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <section aria-labelledby="results-heading">
        <h2 id="results-heading" className="sr-only">Results</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.slice(0, show).map((o) => (
            <RoleCard key={o.id} role={o} date={sort === "opened" ? "opens" : "closes"} />
          ))}
        </div>
        {results.length > show && (
          <div className="mt-6 text-center">
            <Button variant="outline" onClick={() => setParam("show", String(show + PAGE_SIZE))}>
              Show more ({results.length - show} left)
            </Button>
          </div>
        )}
        </section>
      )}
      </div>
    </div>
  );
}
