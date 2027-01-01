"use client";

import { ArrowLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";

import Link from "@/components/site/link";

/** Returns to the previous page on this site, keeping its filters, or to the home page if there isn't one. */
export function BackLink() {
  const router = useRouter();
  return (
    <Link
      href="/"
      onClick={(event) => {
        // Let new-tab clicks through. canGoBack only counts this site's pages, so Back never leaves it.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const { navigation } = window as Window & { navigation?: { canGoBack: boolean } };
        if (!navigation?.canGoBack) return;
        event.preventDefault();
        router.back();
      }}
      className="-my-2 inline-flex items-center gap-1.5 py-2 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeftIcon className="size-4" aria-hidden />
      Back
    </Link>
  );
}
