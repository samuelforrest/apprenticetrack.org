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
      { source: "/contribute", destination: "/about#contribute", permanent: true },
      { source: "/apprenticeships", destination: "/roles", permanent: true },
      { source: "/apprenticeships/:id", destination: "/roles/:id", permanent: true },
      // Guides became lessons in the course.
      { source: "/guides", destination: "/course", permanent: true },
      { source: "/guides/:slug", destination: "/course/:slug", permanent: true },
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
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
