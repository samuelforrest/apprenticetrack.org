import Link from "next/link";

import { LogoMark } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";

// Deliberately minimal: the home page is the hub, and the logo always leads back to it.
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-12 max-w-6xl items-center gap-6 px-4 lg:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold tracking-tight"
        >
          <LogoMark className="size-6" />
          {site.name}
        </Link>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto text-[13px] text-muted-foreground"
          nativeButton={false}
          render={
            <a href={site.repoUrl} target="_blank" rel="noopener noreferrer" />
          }
        >
          GitHub
        </Button>
      </div>
    </header>
  );
}
