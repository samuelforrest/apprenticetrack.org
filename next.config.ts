import type { NextConfig } from "next";

// Every listing page is pre-rendered from content/roles at build time.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // These endpoints read listings (and, for /mcp, guides) from disk at request time.
  outputFileTracingIncludes: {
    "/mcp": ["./content/**/*"],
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
      // Every test type has its own top-level page.
      { source: "/tests", destination: "/tools", permanent: true },
      { source: "/tests/sjt-:test", destination: "/situational-judgement/:test", permanent: true },
      { source: "/tests/numerical-:test", destination: "/numerical-reasoning/:test", permanent: true },
      { source: "/tests/verbal-:test", destination: "/verbal-reasoning/:test", permanent: true },
      { source: "/tests/logical-:test", destination: "/logical-reasoning/:test", permanent: true },
      { source: "/tests/personality", destination: "/personality", permanent: true },
      { source: "/tests/games", destination: "/arctic-shores", permanent: true },
      { source: "/tests/games/:path*", destination: "/arctic-shores/:path*", permanent: true },
      { source: "/games", destination: "/arctic-shores", permanent: true },
      { source: "/games/:path*", destination: "/arctic-shores/:path*", permanent: true },
      // The university hub was removed before launch.
      { source: "/universities", destination: "/", permanent: true },
      { source: "/universities/:slug*", destination: "/", permanent: true },
      { source: "/contribute", destination: "https://github.com/samuelforrest/apprenticetrack.org/blob/main/CONTRIBUTING.md", permanent: false },
      { source: "/apprenticeships", destination: "/", permanent: true },
      // The employer pages (Company Hub) were removed.
      { source: "/employers", destination: "/", permanent: true },
      { source: "/employers/:slug*", destination: "/", permanent: true },
      { source: "/apprenticeships/:id", destination: "/roles/:id", permanent: true },
      // Guides became lessons in the course.
      { source: "/guides", destination: "/course", permanent: true },
      { source: "/guides/:slug", destination: "/course/:slug", permanent: true },
    ];
  },
  // Markdown for AI agents (src/app/md, src/lib/agent-markdown.ts): add ".md" to a page URL,
  // or request the page itself with `Accept: text/markdown`.
  async rewrites() {
    const wantsMarkdown = [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }];
    const pages: [string, string][] = [
      ["/", "/md"],
      ["/roles", "/md/roles"],
      ["/recent", "/md/recent"],
      ["/course", "/md/course"],
      ["/roles/:id", "/md/roles/:id"],
      ["/course/:slug", "/md/course/:slug"],
      ["/courses", "/md/courses"],
      ["/courses/:slug", "/md/courses/:slug"],
    ];
    return {
      beforeFiles: [
        { source: "/index.md", destination: "/md" },
        { source: "/roles.md", destination: "/md/roles" },
        { source: "/recent.md", destination: "/md/recent" },
        { source: "/course.md", destination: "/md/course" },
        { source: "/roles/:id.md", destination: "/md/roles/:id" },
        { source: "/course/:slug.md", destination: "/md/course/:slug" },
        { source: "/courses.md", destination: "/md/courses" },
        { source: "/courses/:slug.md", destination: "/md/courses/:slug" },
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
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
