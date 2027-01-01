import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";

import { CookieBanner } from "@/components/site/cookie-consent";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { site } from "@/config/site";
import { SITE_MODE_SCRIPT } from "@/lib/site-mode-script";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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
      // The script below sets data-site before React loads.
      suppressHydrationWarning
      className={cn("dark", "h-full", "antialiased", geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: SITE_MODE_SCRIPT }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <Header />
        <main
          id="main"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 lg:px-6"
        >
          {children}
        </main>
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
