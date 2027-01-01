import Link from "@/components/site/link";

import { MobileNav } from "@/components/site/mobile-nav";
import { ModeToggle } from "@/components/site/mode-toggle";
import { LogoMark } from "@/components/site/logo";
import { SiteSearch } from "@/components/site/site-search";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { site } from "@/config/site";
import { TOOL_GROUPS, toolsIn } from "@/lib/tools";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 lg:px-6">
        <div className="full-only lg:hidden">
          <MobileNav />
        </div>
        <Link href="/" className="mr-2 flex items-center gap-2 text-sm font-semibold tracking-tight">
          <LogoMark className="size-7" />
          <span className="hidden sm:inline">{site.name}</span>
        </Link>

        <NavigationMenu className="full-only hidden lg:flex">
          <NavigationMenuList>
            {TOOL_GROUPS.map((group) => (
              <NavigationMenuItem key={group.id}>
                <NavigationMenuTrigger>{group.title}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[34rem] grid-cols-2 gap-1">
                    {toolsIn(group).map(({ href, title, description, icon: Icon }) => (
                      <li key={href}>
                        <NavigationMenuLink render={<Link href={href} />} className="items-start gap-3">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-brand">
                            <Icon />
                          </span>
                          <span className="flex min-w-0 flex-col gap-0.5">
                            <span className="font-medium">{title}</span>
                            <span className="line-clamp-2 text-xs text-muted-foreground">{description}</span>
                          </span>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="ml-auto flex items-center gap-2">
          <ModeToggle />
          <div className="full-only">
            <SiteSearch />
          </div>
        </div>
      </div>
    </header>
  );
}
