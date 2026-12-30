import { ArrowRightIcon, CodeIcon } from "lucide-react";
import Link from "@/components/site/link";

import { Card, CardContent } from "@/components/ui/card";
import { site } from "@/config/site";
import { TOOL_GROUPS, toolsIn } from "@/lib/tools";

const link = "group block h-full";
const card = "h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-lg dark:group-hover:ring-brand/40";

/** Every free tool, all visible, in the same three-column card grid as the roles above. */
export function ToolsGrid() {
  const tools = TOOL_GROUPS.flatMap((group) => toolsIn(group));
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {tools.map(({ href, title, description, icon: Icon }) => (
        <li key={href}>
          <Link href={href} className={link}>
            <Card size="sm" className={card}>
            <CardContent className="flex flex-col gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <Icon className="size-5" aria-hidden />
            </span>
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 font-semibold tracking-tight group-hover:text-brand">
                {title}
                <ArrowRightIcon className="size-4 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden />
              </span>
              <span className="text-sm text-muted-foreground">{description}</span>
            </div>
            </CardContent>
            </Card>
          </Link>
        </li>
      ))}
      <li>
        <a href={site.repoUrl} target="_blank" rel="noopener noreferrer" className={link}>
          <Card size="sm" className={card}>
          <CardContent className="flex flex-col gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-muted text-foreground">
            <CodeIcon className="size-5" aria-hidden />
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-semibold tracking-tight group-hover:text-brand">Contribute on GitHub</span>
            <span className="text-sm text-muted-foreground">Add a role, fix a listing or suggest a new tool.</span>
          </div>
          </CardContent>
          </Card>
        </a>
      </li>
    </ul>
  );
}
