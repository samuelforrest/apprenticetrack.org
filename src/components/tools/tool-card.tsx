import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { Tool } from "@/lib/tools";

export function ToolCard({ href, title, description, icon: Icon, external, beta }: Tool) {
  const className =
    "group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/50";
  const body = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-primary">
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <span className="min-w-0 flex-1 font-semibold tracking-tight group-hover:text-primary">{title}</span>
      {beta && (
        <Badge variant="outline" className="shrink-0 border-amber-400/30 bg-amber-400/10 text-amber-300">
          Beta
        </Badge>
      )}
      <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden />
    </>
  );
  return external ? (
    <a href={href} title={description} className={className}>{body}</a>
  ) : (
    <Link href={href} title={description} className={className}>{body}</Link>
  );
}
