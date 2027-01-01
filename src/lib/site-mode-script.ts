export type SiteMode = "normal" | "full";

export const MODE_KEY = "site:mode:v1";

/** Runs in the page before anything is drawn, so the wrong mode never flashes up. Without JavaScript, the full site shows. */
export const SITE_MODE_SCRIPT = `try{var m=localStorage.getItem("${MODE_KEY}")}catch(e){}document.documentElement.dataset.site=m==='"full"'?"full":"normal"`;
