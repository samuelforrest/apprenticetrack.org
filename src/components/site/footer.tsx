import Link from "next/link";

import { site } from "@/config/site";

export function Footer() {
  return (
    <footer className="mt-20 border-t print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-6">
        <p>
          <span className="font-medium text-foreground">{site.name}</span> ·
          Listings are ocassionally inaccurate. Copyright 2026. Open Source
          Project.
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/employers" className="hover:text-foreground">
            Roles
          </Link>
          <Link href="/universities" className="hover:text-foreground">
            Tools
          </Link>
          <Link href="/recent" className="hover:text-foreground">
            About
          </Link>

          <a
            href={site.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
