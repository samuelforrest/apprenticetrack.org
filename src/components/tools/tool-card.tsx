import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";

import type { Tool } from "@/lib/tools";

export function ToolCard({ href, title, description, icon: Icon, external }: Tool) {
  const className =
    "group flex items-start gap-4 rounded-xl border bg-card p-5 transition-colors hover:bg-muted/50";
  const body = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-primary">
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <span className="min-w-0 flex-1 space-y-1">
        <span className="block font-semibold tracking-tight group-hover:text-primary">{title}</span>
        <span className="block text-sm text-muted-foreground">{description}</span>
      </span>
      <ChevronRightIcon className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden />
    </>
  );
  return external ? (
    <a href={href} className={className}>{body}</a>
  ) : (
    <Link href={href} className={className}>{body}</Link>
  );
}
