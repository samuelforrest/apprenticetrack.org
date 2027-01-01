import Link from "@/components/site/link";

import { LogoMark } from "@/components/site/logo";
import { site } from "@/config/site";
import { TOOL_GROUPS, toolsIn } from "@/lib/tools";

export function Footer() {
  return (
    <footer className="full-only mt-24 border-t bg-card/40 print:hidden">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-6 lg:px-6">
        <div className="flex flex-col gap-3 lg:col-span-2">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <LogoMark className="size-7" />
            {site.name}
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            Free and open source. No sign-up, no ads. Always check details on the employer&apos;s site before applying.
          </p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <a href={site.repoUrl} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
              GitHub
            </a>
            <a href="/feed.xml" className="hover:text-foreground">
              RSS
            </a>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy and cookies
            </Link>
          </div>
        </div>
        {TOOL_GROUPS.map((group) => (
          <nav key={group.id} aria-label={group.title} className="flex flex-col gap-2 text-sm">
            <p className="font-medium">{group.title}</p>
            {toolsIn(group).map((t) => (
              <Link key={t.href} href={t.href} className="text-muted-foreground transition-colors hover:text-foreground">
                {t.title}
              </Link>
            ))}
          </nav>
        ))}
      </div>
    </footer>
  );
}
