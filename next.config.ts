import type { NextConfig } from "next";

import { slugify } from "./src/lib/slug";
import { SECTORS } from "./src/lib/taxonomy";

// Towns that had their own page under /degree-apprenticeships, for redirects.
const TOWNS = [
  "Belfast", "Birmingham", "Bolton", "Bristol", "Cambridge", "Crawley", "Derby", "Edinburgh", "Exeter", "Glasgow",
  "Leeds", "Liverpool", "London", "Manchester", "Newcastle upon Tyne", "Nottingham", "Peterborough", "Plymouth", "Swindon", "Warrington",
];

// Every listing page is pre-rendered from content/roles at build time.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // These endpoints read listings from disk at request time.
  outputFileTracingIncludes: {
    "/mcp": ["./content/roles/**/*"],
    "/feed.xml": ["./content/roles/**/*"],
    "/calendar.ics": ["./content/roles/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      // The roles list moved to the home page; filters in the URL carry over. Requests for Markdown
      // still get the full list (see rewrites).
      {
        source: "/roles",
        missing: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }],
        destination: "/",
        permanent: true,
      },
      // The newest-first list is now a sort order on the home page.
      { source: "/recent", destination: "/?sort=opened", permanent: true },
      { source: "/saved", destination: "/", permanent: true },
      { source: "/tools", destination: "/", permanent: true },
      { source: "/ai", destination: "/", permanent: true },
      // The sector and town pages are now searches on the home page.
      ...[...SECTORS.map((name) => ["sector", name]), ...TOWNS.map((name) => ["location", name])].map(([filter, name]) => ({
        source: `/degree-apprenticeships/${slugify(name)}`,
        // Next.js decodes the query once, so names are encoded twice.
        destination: `/?${filter}=${encodeURIComponent(encodeURIComponent(name))}`,
        permanent: true,
      })),
      { source: "/degree-apprenticeships/:slug*", destination: "/", permanent: true },
      { source: "/privacy", destination: "/", permanent: true },
      // The Course Researcher was removed.
      { source: "/courses", destination: "/", permanent: true },
      { source: "/courses/:slug*", destination: "/", permanent: true },
      // The university hub was removed before launch.
      { source: "/universities", destination: "/", permanent: true },
      { source: "/universities/:slug*", destination: "/", permanent: true },
      { source: "/contribute", destination: "https://github.com/samuelforrest/apprenticetrack.org/blob/main/CONTRIBUTING.md", permanent: false },
      { source: "/apprenticeships", destination: "/", permanent: true },
      // The employer pages (Company Hub) were removed.
      { source: "/employers", destination: "/", permanent: true },
      { source: "/employers/:slug*", destination: "/", permanent: true },
      { source: "/apprenticeships/:id", destination: "/roles/:id", permanent: true },
    ];
  },
  // Markdown for AI agents (src/app/md, src/lib/agent-markdown.ts): add ".md" to a page URL,
  // or request the page itself with `Accept: text/markdown`.
  async rewrites() {
    const wantsMarkdown = [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }];
    const pages: [string, string][] = [
      ["/", "/md"],
      ["/about", "/md/about"],
      ["/roles", "/md/roles"],
      ["/roles/:id", "/md/roles/:id"],
    ];
    return {
      beforeFiles: [
        { source: "/index.md", destination: "/md" },
        { source: "/about.md", destination: "/md/about" },
        { source: "/roles.md", destination: "/md/roles" },
        { source: "/roles/:id.md", destination: "/md/roles/:id" },
        ...pages.map(([source, destination]) => ({ source, destination, has: wantsMarkdown })),
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
