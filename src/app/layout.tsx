import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, VT323 } from "next/font/google";
import { ContactButton } from "@/components/contact-button";
import { CrtFrame } from "@/components/crt-frame";
import { SiteFooter, SiteHeader, TabBar } from "@/components/site-chrome";
import { site } from "@/content/site";
import { csp } from "./csp";
import { baseOpenGraph, homeTitle } from "./shared-metadata";
import "./globals.css";

// Self-hosted at build time by next/font, so no request goes to Google (and the CSP holds).
// Archivo is variable in weight and width; the display type uses the wide end (font-stretch: 125%, weight 900).
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
// Body and figures.
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "600"] });
// Terminal labels, nav, buttons and the HUD.
const vt323 = VT323({ variable: "--font-vt323", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  // Absolute URLs for Open Graph images and links.
  metadataBase: site.url ? new URL(site.url) : undefined,
  title: { default: homeTitle, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: baseOpenGraph,
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  colorScheme: "dark",
};

// Structured data lives with the pages it describes (src/app/structured-data.ts), not here.

// Runs before paint: a visitor who switched the effects off doesn't see them start, and the home page's boot screen
// (once per session, Effects on, no reduced motion) is up before the first frame. See boot-screen.tsx.
// WebKit (Safari, and every iOS browser) gets no glass bend: its feDisplacementMap drew the page blank and made
// scrolling several times slower in testing (D-038). It's detected here, before paint, because CSS can't tell.
const prePaintScript = `(function(){var d=document.documentElement,u=navigator.userAgent;if(/AppleWebKit/.test(u)&&!/Chrome|Chromium|Edg|Android/.test(u))d.dataset.bend="off";try{if(localStorage.getItem("motion")==="off")d.dataset.motion="off";if(location.pathname==="/"&&d.dataset.motion!=="off"&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("booted"))d.dataset.boot="on"}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" suppressHydrationWarning className={`${archivo.variable} ${plexMono.variable} ${vt323.variable} h-full`}>
      <head>
        {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={csp} />}
        <script dangerouslySetInnerHTML={{ __html: prePaintScript }} />
      </head>
      <body className="h-full">
        <CrtFrame overlay={<ContactButton />}>
          {/* Target of the footer's "Back to top": an in-flow element at the start of the glass. Focusable (not
              tabbable) so the next Tab after it lands on the skip link. */}
          <div id="top" tabIndex={-1} className="outline-none" />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-fg focus:px-4 focus:py-3 focus:font-term focus:text-xl focus:text-bg"
          >
            Skip to content
          </a>
          <div className="crt-page">
            <SiteHeader />
            <main id="main" className="relative flex-1">
              {children}
            </main>
            <SiteFooter />
            <TabBar />
          </div>
        </CrtFrame>
      </body>
    </html>
  );
}
