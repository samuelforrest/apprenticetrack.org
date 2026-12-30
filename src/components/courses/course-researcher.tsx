"use client";

import { BriefcaseIcon, ChevronRightIcon, ClockIcon, SearchIcon, XIcon } from "lucide-react";
import Link from "@/components/site/link";
import { useMemo, useSyncExternalStore } from "react";

import { FilterSelect } from "@/components/roles/directory";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { plural } from "@/lib/format";

export type CourseCard = {
  slug: string;
  reference: string;
  title: string;
  level: number;
  degree: "integrated" | "non-integrated" | null;
  route: string;
  overview: string;
  duration: string;
  jobTitles: string[];
  keywords: string[];
  options: string[];
  roles: number;
  openRoles: number;
  providers: string[];
};

const SORTS = [
  { value: "roles", label: "Most open roles" },
  { value: "title", label: "A to Z" },
];

// Filters live in the URL so a search can be shared, but are read with useSyncExternalStore rather
// than useSearchParams: the server snapshot is "no filters", so every course is in the pre-rendered
// HTML (for search engines and AI agents) and the browser applies the URL's filters on hydration.
const EVENT = "course-researcher:url";
const subscribe = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(EVENT, cb);
  };
};
const useSearch = () => useSyncExternalStore(subscribe, () => window.location.search, () => "");

function setParam(key: string, value: string | null) {
  const next = new URLSearchParams(window.location.search);
  if (!value || value === "all") next.delete(key);
  else next.set(key, value);
  const qs = next.toString();
  window.history.replaceState(window.history.state, "", qs ? `?${qs}` : window.location.pathname);
  window.dispatchEvent(new Event(EVENT));
}

export function CourseResearcher({ courses }: { courses: CourseCard[] }) {
  const params = new URLSearchParams(useSearch());
  const q = params.get("q") ?? "";
  const level = params.get("level") ?? "all";
  const route = params.get("route") ?? "all";
  const sort = params.get("sort") ?? "roles";
  const openOnly = params.get("open") === "1";

  const routes = useMemo(
    () => [...new Set(courses.map((c) => c.route).filter(Boolean))].sort().map((r) => ({ value: r, label: r })),
    [courses],
  );

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const items = courses.filter((c) => {
      if (level !== "all" && String(c.level) !== level) return false;
      if (route !== "all" && c.route !== route) return false;
      if (openOnly && c.openRoles === 0) return false;
      if (terms.length === 0) return true;
      const haystack = [c.title, c.reference, c.route, c.overview, ...c.jobTitles, ...c.keywords, ...c.options, ...c.providers]
        .join(" ")
        .toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
    return sort === "title"
      ? items.sort((a, b) => a.title.localeCompare(b.title))
      : items.sort((a, b) => b.openRoles - a.openRoles || b.roles - a.roles || a.title.localeCompare(b.title));
  }, [courses, q, level, route, openOnly, sort]);

  const filtersActive = q !== "" || level !== "all" || route !== "all" || openOnly;

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={q}
            onChange={(e) => setParam("q", e.target.value)}
            placeholder="Search by course, job title or skill, e.g. software engineer, cyber, surveying"
            aria-label="Search courses"
            className="h-11 pl-9 text-base md:text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          <FilterSelect
            label="Level"
            value={level}
            onChange={(v) => setParam("level", v)}
            options={[
              { value: "all", label: "All levels" },
              { value: "6", label: "Level 6 (bachelor's)" },
              { value: "7", label: "Level 7 (master's)" },
            ]}
          />
          <FilterSelect
            label="Subject area"
            value={route}
            onChange={(v) => setParam("route", v)}
            options={[{ value: "all", label: "All subject areas" }, ...routes]}
          />
          <FilterSelect label="Sort" value={sort} onChange={(v) => setParam("sort", v === "roles" ? null : v)} options={SORTS} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox id="open-only" checked={openOnly} onCheckedChange={(checked) => setParam("open", checked ? "1" : null)} />
            <Label htmlFor="open-only" className="font-normal text-muted-foreground">
              Only courses with open roles
            </Label>
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {plural(results.length, "course", "courses")}
          </p>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="rounded-4xl border border-dashed p-10 text-center">
          <p className="font-medium">No courses match</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a job title, such as &ldquo;engineer&rdquo; or &ldquo;analyst&rdquo;.</p>
          {filtersActive && (
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                window.history.replaceState(window.history.state, "", window.location.pathname);
                window.dispatchEvent(new Event(EVENT));
              }}
            >
              <XIcon />
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/courses/${c.slug}`}
                className="group block h-full"
              ><Card size="sm" className="h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-lg dark:group-hover:ring-brand/40"><CardContent className="flex h-full flex-col gap-3">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="secondary">Level {c.level}</Badge>
                  {c.degree === "integrated" && <Badge variant="outline">Degree included</Badge>}
                  {c.options.length > 0 && <Badge variant="outline">{plural(c.options.length, "specialism")}</Badge>}
                </div>
                <div className="space-y-1">
                  <h2 className="font-semibold tracking-tight group-hover:text-brand">{c.title}</h2>
                  <p className="line-clamp-2 text-sm text-muted-foreground">{c.overview}</p>
                </div>
                {c.jobTitles.length > 0 && (
                  <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
                    <BriefcaseIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                    <span className="line-clamp-1">{c.jobTitles.slice(0, 3).join(", ")}</span>
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3 text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <ClockIcon className="size-3.5" aria-hidden /> {c.duration}
                  </span>
                  <span className={c.openRoles > 0 ? "flex items-center gap-1 font-medium text-brand" : "flex items-center gap-1 text-muted-foreground"}>
                    {c.openRoles > 0 ? plural(c.openRoles, "open role") : "No open roles listed"}
                    <ChevronRightIcon className="size-4" aria-hidden />
                  </span>
                </div>
              </CardContent></Card></Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
