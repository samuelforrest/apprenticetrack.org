import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

/**
 * A titled card for long-form pages (such as AI), so their text sits at the same width and
 * indent. Pass `id` to make the section linkable, e.g. /ai#step-1.
 */
export function ContentCard({
  id,
  title,
  children,
  className,
}: {
  id?: string;
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <Card id={id} className={cn("scroll-mt-20", className)}>
    <CardContent>
    <section aria-labelledby={headingId} className="space-y-4">
      <h2 id={headingId} className="text-lg font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
    </CardContent>
    </Card>
  );
}
