"use client";

import { BriefcaseIcon, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import type { SearchIndexRole } from "@/app/search-index.json/route";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import { formatDate } from "@/lib/format";
import { isFullSite } from "@/lib/site-mode";
import { TOOL_GROUPS, toolsIn } from "@/lib/tools";

// Loaded once, the first time the search opens, and shared by every later open.
let indexPromise: Promise<SearchIndexRole[]> | null = null;
const loadIndex = () =>
  (indexPromise ??= fetch("/search-index.json")
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => {
      indexPromise = null;
      return [];
    }));

/** Site-wide search: every role and every tool, opened with ⌘K / Ctrl+K or "/". Full site only. */
export function SiteSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [roles, setRoles] = useState<SearchIndexRole[] | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isFullSite()) return;
      const target = e.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, select, [contenteditable=true]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open && !roles) loadIndex().then(setRoles);
  }, [open, roles]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        onPointerEnter={() => void loadIndex()}
        className="w-9 justify-center px-0 text-muted-foreground sm:w-56 sm:justify-start sm:px-3"
        aria-label="Search roles and tools"
      >
        <SearchIcon data-icon="inline-start" />
        <span className="hidden flex-1 text-left font-normal sm:inline">Search…</span>
        <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search ApprenticeTrack"
        description="Find a role, employer or tool"
      >
        <Command>
        <CommandInput placeholder="Search roles, employers, cities or tools…" />
        <CommandList>
          <CommandEmpty>{roles ? "No matches. Try a company or city." : "Loading roles…"}</CommandEmpty>
          {TOOL_GROUPS.map((group) => (
            <CommandGroup key={group.id} heading={group.title}>
              {toolsIn(group).map(({ href, title, icon: Icon, description }) => (
                <CommandItem key={href} value={`${title} ${description}`} onSelect={() => go(href)}>
                  <Icon />
                  {title}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
          {roles && roles.length > 0 && (
            <>
              <CommandSeparator />
              <CommandGroup heading="Roles">
                {roles.map((o) => (
                  <CommandItem
                    key={o.id}
                    value={`${o.title} ${o.company} ${o.locations.join(" ")} ${o.id}`}
                    onSelect={() => go(`/roles/${o.id}`)}
                  >
                    <BriefcaseIcon />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate">{o.title}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {o.company}
                        {o.locations.length > 0 && ` · ${o.locations.join(", ")}`}
                      </span>
                    </span>
                    {o.closes && <CommandShortcut className="shrink-0 whitespace-nowrap">{formatDate(o.closes)}</CommandShortcut>}
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
