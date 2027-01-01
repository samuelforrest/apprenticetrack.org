"use client";

import { useEffect } from "react";

import { setSiteMode, useSiteMode } from "@/lib/site-mode";

const option = "rounded-full px-3 py-1 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50";

/** Switches between the minimalist site (just search, stored as "normal") and the full site (every tool). */
export function ModeToggle() {
  const mode = useSiteMode();

  // Also picks up a change made in another tab.
  useEffect(() => {
    if (mode) document.documentElement.dataset.site = mode;
  }, [mode]);

  // The highlight follows the <html> attribute, which is right before React has loaded.
  return (
    <div role="group" aria-label="Site version" className="flex shrink-0 rounded-full border bg-card p-0.5 text-sm">
      <button
        type="button"
        aria-pressed={mode ? mode === "normal" : undefined}
        onClick={() => setSiteMode("normal")}
        className={`${option} in-data-[site=normal]:bg-foreground in-data-[site=normal]:text-background`}
      >
        Minimalist
      </button>
      <button
        type="button"
        aria-pressed={mode ? mode === "full" : undefined}
        onClick={() => setSiteMode("full")}
        className={`${option} in-data-[site=full]:bg-foreground in-data-[site=full]:text-background`}
      >
        Full site
      </button>
    </div>
  );
}
