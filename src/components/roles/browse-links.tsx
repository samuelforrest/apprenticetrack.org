import Link from "@/components/site/link";
import { getLandingPages } from "@/lib/landing";

/** Links to every sector and town page that has open roles. */
export function BrowseLinks({ exclude }: { exclude?: string }) {
  const pages = getLandingPages().filter((p) => p.roles.length > 0 && p.slug !== exclude);
  return (
    <div className="grid gap-8 md:grid-cols-2">
      {(["sector", "town"] as const).map((kind) => (
        <nav key={kind} aria-labelledby={`browse-${kind}`} className="space-y-3">
          <h2 id={`browse-${kind}`} className="text-lg font-semibold">
            {kind === "sector" ? "Browse by sector" : "Browse by town or city"}
          </h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            {pages.filter((p) => p.kind === kind).map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/degree-apprenticeships/${p.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {p.name} <span className="tabular-nums opacity-70">{p.roles.length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
  );
}
