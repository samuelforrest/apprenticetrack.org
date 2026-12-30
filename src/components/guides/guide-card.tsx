import { ArrowRightIcon } from "lucide-react";
import Link from "@/components/site/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Guide } from "@/lib/guides";
import { cn } from "@/lib/utils";

export function GuideCard({ guide, featured = false }: { guide: Guide; featured?: boolean }) {
  return (
    <Link
      href={`/course/${guide.slug}`}
      className="group block h-full"
    >
      <Card size={featured ? "default" : "sm"} className="h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-lg dark:group-hover:ring-brand/40">
      <CardContent className={cn("flex h-full flex-col gap-3", featured && "gap-4")}>
      <div className="flex items-center gap-2">
        <Badge variant={featured ? "default" : "secondary"}>{featured ? "Start here" : "Lesson"}</Badge>
        <span className="text-xs text-muted-foreground">{guide.readingMinutes} min read</span>
      </div>
      <div className="space-y-1.5">
        <h3
          className={cn(
            "font-semibold leading-snug text-balance transition-colors group-hover:text-brand",
            featured && "text-xl tracking-tight md:text-2xl",
          )}
        >
          {guide.title}
        </h3>
        <p className={cn("text-sm text-muted-foreground", featured && "text-[15px]")}>{guide.description}</p>
      </div>
      <span className="mt-auto flex items-center gap-1 pt-1 text-sm text-muted-foreground transition-colors group-hover:text-brand">
        Read lesson <ArrowRightIcon className="size-3.5" aria-hidden />
      </span>
      </CardContent>
      </Card>
    </Link>
  );
}
