import type { NextConfig } from "next";

// Every listing page is pre-rendered from content/roles at build time.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // These endpoints read listings from disk at request time.
  outputFileTracingIncludes: {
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
      // The roles list moved to the home page; filters in the URL carry over.
      { source: "/roles", destination: "/", permanent: true },
      // The newest-first list is now a sort order on the home page.
      { source: "/recent", destination: "/?sort=opened", permanent: true },
      { source: "/saved", destination: "/", permanent: true },
      { source: "/tools", destination: "/", permanent: true },
      { source: "/ai", destination: "/", permanent: true },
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
