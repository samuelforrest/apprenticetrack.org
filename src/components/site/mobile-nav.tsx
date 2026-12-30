"use client";

import { MenuIcon } from "lucide-react";
import Link from "@/components/site/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { LogoMark } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { site } from "@/config/site";
import { TOOL_GROUPS, toolsIn } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Every tool, grouped, in a side sheet: the header's navigation below the lg breakpoint. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" />}>
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="left" className="w-80 overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <LogoMark className="size-6" />
            {site.name}
          </SheetTitle>
        </SheetHeader>
        <nav aria-label="Main" className="flex flex-col gap-6 px-4 pb-8">
          {TOOL_GROUPS.map((group) => (
            <div key={group.id} className="flex flex-col gap-1">
              <p className="px-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">{group.title}</p>
              {toolsIn(group).map(({ href, title, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === href ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-muted",
                    pathname === href && "bg-muted font-medium",
                  )}
                >
                  <Icon className="size-4 text-brand" aria-hidden />
                  {title}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
