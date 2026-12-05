"use client";

import { BookmarkCheckIcon, BookmarkIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toggleSaved, useSaved } from "@/lib/saved";
import { cn } from "@/lib/utils";

/**
 * Adds a role to (or removes it from) the shortlist in this browser. `icon` is the compact
 * version for cards; it sits above the card's stretched link so it stays clickable.
 */
export function SaveButton({ id, title, icon = false, className }: { id: string; title: string; icon?: boolean; className?: string }) {
  const saved = useSaved();
  const isSaved = saved?.includes(id) ?? false;
  const Icon = isSaved ? BookmarkCheckIcon : BookmarkIcon;
  const label = isSaved ? `Remove ${title} from saved roles` : `Save ${title}`;

  if (icon) {
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        aria-pressed={isSaved}
        title={isSaved ? "Saved" : "Save"}
        disabled={saved === null}
        onClick={() => toggleSaved(id)}
        className={cn("relative z-10 -mt-1 -mr-1 text-muted-foreground hover:text-foreground", isSaved && "text-primary hover:text-primary", className)}
      >
        <Icon className={cn(isSaved && "fill-primary/20")} />
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      aria-pressed={isSaved}
      aria-label={label}
      disabled={saved === null}
      onClick={() => toggleSaved(id)}
      className={cn(isSaved && "border-primary/40 text-primary hover:text-primary", className)}
    >
      <Icon className={cn(isSaved && "fill-primary/20")} />
      {isSaved ? "Saved" : "Save"}
    </Button>
  );
}

/** The header link to /saved, with a count once anything is saved. */
export function SavedCount() {
  const saved = useSaved();
  const n = saved?.length ?? 0;
  if (n === 0) return null;
  return (
    <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground tabular-nums">
      {n}
    </span>
  );
}
