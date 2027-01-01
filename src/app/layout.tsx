import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import Link from "@/components/site/link";
import { site } from "@/config/site";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: UK degree apprenticeships`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_GB" },
  twitter: { card: "summary_large_image" },
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/feed.xml", title: `New roles on ${site.name}` },
      ],
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

// Dark mode only: the `dark` class is fixed so shadcn's dark: variants always apply.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      className={cn("dark", "h-full", "antialiased", "font-sans", inter.variable)}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <main
          id="main"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 lg:px-6"
        >
          {children}
        </main>
        <footer className="px-4 py-6 text-center text-sm text-muted-foreground print:hidden">
          <Link href="/privacy" className="transition-colors hover:text-foreground">
            Privacy
          </Link>
        </footer>
        {/* Cookieless page views. Keep /privacy in step with what this collects. */}
        <Analytics />
      </body>
    </html>
  );
}
