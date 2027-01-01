"use client";

// Minimalist site (just search, stored as "normal") or full site (every tool), chosen with the toggle in the header and
// kept in this browser. It's a data-site attribute on <html>; globals.css hides `full-only`
// elements on the minimalist site. The attribute is set before the page paints (see site-mode-script.ts).
import { createLocalStore } from "@/lib/local-store";
import { MODE_KEY, type SiteMode } from "@/lib/site-mode-script";

const store = createLocalStore<SiteMode>(MODE_KEY, "normal", (v) => (v === "full" ? "full" : "normal"));

/** The chosen mode, or null until the browser has taken over the page. */
export const useSiteMode = store.useValue;
export const setSiteMode = store.write;
export const isFullSite = () => store.read() === "full";
