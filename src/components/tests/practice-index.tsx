import { ChevronRightIcon, PlayIcon } from "lucide-react";
import Link from "next/link";

import { PageHeader, PageShell } from "@/components/site/page-header";
import { cn } from "@/lib/utils";

export type PracticeItem = {
  href: string;
  title: string;
  description: string;
  /** Short facts shown at the bottom of the card, e.g. "10 questions · 12 min". */
  meta: string;
  /** Client-only extras such as a best score, rendered after the meta. */
  extra?: React.ReactNode;
  /** Highlighted first card, e.g. a full assessment run. */
  featured?: boolean;
};

/**
 * The shared layout for every practice index: the test types, Arctic Shores and personality.
 * A one-line header, one grid of cards, and a one-line note underneath.
 */
export function PracticeIndex({
  title,
  description,
  items,
  note,
}: {
  title: string;
  description: string;
  items: PracticeItem[];
  note: string;
}) {
  return (
    <PageShell>
      <PageHeader title={title} description={description} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "group flex flex-col gap-2 rounded-xl border bg-card p-5 transition-colors hover:border-foreground/15 hover:bg-muted/40",
              item.featured && "border-primary/40 bg-primary/5",
            )}
          >
            <span className="flex items-start justify-between gap-3">
              <span
                className={cn(
                  "flex items-center gap-2 font-semibold tracking-tight transition-colors group-hover:text-primary",
                  item.featured && "text-primary",
                )}
              >
                {item.featured && <PlayIcon className="size-4" aria-hidden />}
                {item.title}
              </span>
              <ChevronRightIcon
                className={cn(
                  "mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary",
                  item.featured && "text-primary",
                )}
                aria-hidden
              />
            </span>
            <span className="flex-1 text-sm text-muted-foreground">{item.description}</span>
            <span className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
              {item.meta}
              {item.extra}
            </span>
          </Link>
        ))}
      </div>
      <p className="text-center text-xs text-muted-foreground">{note}</p>
    </PageShell>
  );
}
