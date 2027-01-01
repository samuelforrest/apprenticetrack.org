"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import Link from "@/components/site/link";
import { Button } from "@/components/ui/button";
import { getConsent, setConsent, subscribeConsent, updateRecording } from "@/lib/analytics";

const useConsent = () => useSyncExternalStore(subscribeConsent, getConsent, () => null);

/** Asks about cookies once, and keeps session replay to the pages it's allowed on. */
export function CookieBanner() {
  const pathname = usePathname();
  const consent = useConsent();

  useEffect(() => updateRecording(pathname), [pathname]);

  if (consent !== "pending") return null;
  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-2xl flex-col gap-3 rounded-2xl border bg-card p-4 text-sm shadow-lg sm:flex-row sm:items-center print:hidden"
    >
      <p className="flex-1 text-muted-foreground">
        Can we use cookies to see how people use the site? If you accept, we may record how you browse our listings and
        guides, but never your CV, cover letter or practice tests.{" "}
        <Link href="/privacy" className="text-foreground underline underline-offset-4">
          Privacy
        </Link>
      </p>
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={() => setConsent(false)}>
          No thanks
        </Button>
        <Button variant="outline" className="flex-1" onClick={() => setConsent(true)}>
          Accept
        </Button>
      </div>
    </section>
  );
}

/** Shows the current choice on the privacy page, and lets people change it. */
export function CookieChoice() {
  const consent = useConsent();
  if (consent === null) return <p>Analytics isn&apos;t running in this browser, so there&apos;s nothing to change.</p>;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p role="status">
        {consent === "granted" ? "You've accepted cookies." : consent === "denied" ? "You've declined cookies." : "You haven't chosen yet."}
      </p>
      {consent !== "granted" && (
        <Button variant="outline" onClick={() => setConsent(true)}>
          Accept cookies
        </Button>
      )}
      {consent !== "denied" && (
        <Button variant="outline" onClick={() => setConsent(false)}>
          Decline cookies
        </Button>
      )}
    </div>
  );
}
