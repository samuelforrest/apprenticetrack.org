// Web analytics and session replay (PostHog, EU-hosted). Runs only when a project token is set, so
// forks and local development send nothing and show no cookie banner.
//
// - Until someone accepts cookies, page views are counted without cookies or browser storage.
// - If they accept, PostHog sets cookies and may record the pages listed in RECORDED_PAGES.
//
// The CV, cover letter, interview and test pages promise that what people type stays in their
// browser. Check those promises, and /privacy, before changing what is collected here.
import type { PostHog } from "posthog-js";

const token = process.env.NEXT_PUBLIC_POSTHOG_TOKEN;

/**
 * The only pages replay may record, including anything beneath them. This is an allowlist so that a
 * new page is never recorded by accident. Never add pages where people enter or see their own
 * details: CV, cover letter, interview, coach, saved roles, tests, personality or games.
 */
const RECORDED_PAGES = [
  "/roles",
  "/recent",
  "/degree-apprenticeships",
  "/courses",
  "/course",
  "/insights",
  "/deadline-calendar",
  "/open-data",
  "/ai",
];

export const canRecord = (pathname: string) =>
  pathname === "/" || RECORDED_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`));

export type Consent = "granted" | "denied" | "pending";

let posthog: PostHog | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export function startAnalytics() {
  if (!token) return;
  // Loaded separately so analytics never holds up the page.
  import("posthog-js")
    .then(({ default: client }) => {
      client.init(token, {
        api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com",
        defaults: "2026-08-30",
        // Together these count people who decline, or haven't chosen yet, without cookies.
        cookieless_mode: "on_reject",
        opt_out_capturing_by_default: true,
        person_profiles: "identified_only",
        capture_pageview: "history_change",
        capture_pageleave: true,
        autocapture: false,
        rageclick: false,
        capture_dead_clicks: false,
        capture_heatmaps: false,
        capture_exceptions: false,
        capture_performance: false,
        disable_surveys: true,
        advanced_disable_feature_flags: true,
        // Off until updateRecording() allows it for the current page.
        disable_session_recording: true,
        session_recording: { maskAllInputs: true },
      });
      posthog = client;
      updateRecording(window.location.pathname);
      notify();
    })
    // Blocked or offline: the site works the same without it.
    .catch(() => {});
}

/** Records only if cookies were accepted and the page is on the allowlist. */
export function updateRecording(pathname: string) {
  if (!posthog) return;
  if (canRecord(pathname) && posthog.get_explicit_consent_status() === "granted") posthog.startSessionRecording();
  else posthog.stopSessionRecording();
}

/** Called as a navigation starts, so recording has stopped before a private page appears. */
export function stopRecordingBefore(url: string) {
  if (posthog && !canRecord(new URL(url, window.location.href).pathname)) posthog.stopSessionRecording();
}

export function setConsent(accepted: boolean) {
  if (!posthog) return;
  if (accepted) posthog.opt_in_capturing();
  else posthog.opt_out_capturing();
  updateRecording(window.location.pathname);
  notify();
}

/** The visitor's choice, or null when analytics is off or still loading. */
export const getConsent = (): Consent | null => posthog?.get_explicit_consent_status() ?? null;

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
