"use client";

import { BookmarkIcon, MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { SavedCount } from "@/components/roles/save-button";
import { LogoMark } from "@/components/site/logo";
import { ShareMenu } from "@/components/site/share-menu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { site } from "@/config/site";
import { ALL_TOOLS } from "@/lib/tools";
import { cn } from "@/lib/utils";

// Two main sections: the role directory, and everything else under Tools.
const TOOL_PATHS = ALL_TOOLS.filter((t) => !t.external)
  .map((t) => t.href);

const NAV = [
  { href: "/roles", label: "Roles", also: [] as string[] },
  { href: "/tools", label: "Tools", also: TOOL_PATHS },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const matches = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const isActive = (href: string) =>
    matches(href) ||
    (NAV.find((n) => n.href === href)?.also.some(matches) ?? false);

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
        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-2.5 py-1 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                isActive(item.href) && "bg-muted text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "text-[13px] text-muted-foreground",
              isActive("/saved") && "bg-muted text-foreground",
            )}
            aria-label="Saved roles"
            nativeButton={false}
            render={<Link href="/saved" />}
          >
            <BookmarkIcon data-icon="inline-start" />
            <span className="hidden sm:inline">Saved</span>
            <SavedCount />
          </Button>
          <ShareMenu />
          <Button
            variant="ghost"
            size="sm"
            className="hidden text-[13px] text-muted-foreground sm:inline-flex"
            nativeButton={false}
            render={
              <a
                href={site.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            GitHub
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <MenuIcon />
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <LogoMark className="size-5" />
                  {site.name}
                </SheetTitle>
              </SheetHeader>
              <nav className="grid gap-1 px-4" aria-label="Mobile">
                {NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                      isActive(item.href) && "bg-muted text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
