import { SceneKeeper } from "@/components/crew/scene-keeper";
import { PrintCv } from "@/components/print-cv";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WebMCP } from "@/components/webmcp";
import { DATA } from "@/data/resume";
import { SCENE_PAPER, SCENE_SCRIPT } from "@/lib/scene-script";
import { cn } from "@/lib/utils";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import "./globals.css";

// Self-hosted rather than through next/font/google, whose Turbopack loader
// intermittently failed both `next dev` and `next build` here with "queries have
// exactly one entry". All four are cut to the latin subset and are under the SIL
// Open Font License; each licence sits beside its file. They are the faces the
// two apps' own sites use: Bin Man's pixel face and body face, Snag's display
// face and code face.
//
// These deliberately do NOT claim the --font-sans / --font-mono names. Those are
// Tailwind theme tokens, and a token defined as `var(--font-sans)` that resolves
// against a property of the same name is a circular reference: the declaration
// is dropped and the typeface silently never applies. Keep the loader variables
// and the theme tokens on separate names, and map one to the other in
// globals.css.
const fontBody = localFont({
  src: "./fonts/AtkinsonHyperlegibleNext-latin.woff2",
  weight: "200 800",
  variable: "--font-atkinson",
  display: "swap",
});

// Carries its optical size axis, so the headline is drawn in the display cut
// and a line in a card in the text cut, from one file.
const fontDisplay = localFont({
  src: "./fonts/BricolageGrotesque-latin.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
  display: "swap",
});

const fontPixel = localFont({
  src: "./fonts/Silkscreen-latin.woff2",
  weight: "400",
  variable: "--font-silkscreen",
  display: "swap",
});

const fontCode = localFont({
  src: "./fonts/MartianMono-latin.woff2",
  weight: "100 800",
  variable: "--font-martian",
  display: "swap",
  preload: false,
});

// The page's paper, whatever the system is set to: day paper as sent, and
// SceneKeeper changes it to the night's when the page shows the evenings.
export const viewport: Viewport = {
  themeColor: SCENE_PAPER.day,
};

export const metadata: Metadata = {
  metadataBase: new URL(DATA.url),
  title: {
    default: DATA.name,
    template: `%s | ${DATA.name}`,
  },
  description: DATA.description,
  keywords: [
    "Frontend Developer",
    "React Developer",
    "Next.js Developer",
    "TypeScript",
    "Tailwind CSS",
    "Glasgow",
    "Scotland",
    "Web Development",
    "Software Engineer",
    "Steve McKinnon",
  ],
  authors: [{ name: DATA.name, url: DATA.url }],
  creator: DATA.name,
  openGraph: {
    title: `${DATA.name}`,
    description: DATA.description,
    url: DATA.url,
    siteName: `${DATA.name}`,
    locale: "en_GB",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  twitter: {
    title: `${DATA.name}`,
    card: "summary_large_image",
    creator: "@stevenmckinnon",
  },
  verification: {
    google: "",
    yandex: "",
  },
};

// Tells search engines and recruiting tools who this is without them having to
// read the page. Escaped as the Next.js JSON-LD guide advises.
const PERSON_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Person",
  name: DATA.name,
  url: DATA.url,
  email: `mailto:${DATA.contact.email}`,
  jobTitle: DATA.work[0]?.title,
  worksFor: { "@type": "Organization", name: DATA.work[0]?.company },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Glasgow",
    addressCountry: "GB",
  },
  knowsAbout: DATA.skills.map((skill) => skill.name),
  sameAs: Object.values(DATA.contact.social)
    .filter((social) => social.navbar)
    .map((social) => social.url),
}).replace(/</g, "\\u003c");

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variables live on <html> rather than <body> so the
    // `html { @apply font-sans }` rule in globals.css can resolve them. The
    // script in <head> may set data-scene before React hydrates, which is
    // what suppressHydrationWarning is for: that attribute only.
    <html
      lang="en-GB"
      suppressHydrationWarning
      className={cn(
        fontBody.variable,
        fontDisplay.variable,
        fontPixel.variable,
        fontCode.variable,
      )}
    >
      <head>
        {/* A returning visitor who chose the evenings gets them on the first
            paint, not after the page has loaded. */}
        <script dangerouslySetInnerHTML={{ __html: SCENE_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground selection:bg-hivis selection:text-on-hivis relative mx-auto min-h-dvh font-sans antialiased">
        {/* Controls that do nothing without a script should not be offered
            without one. The content they sit over is all there regardless. */}
        <noscript>
          <style>{`[data-needs-js]{display:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: PERSON_JSON_LD }}
        />
        <a
          href="#content"
          className="focus:bg-hivis focus:text-on-hivis focus:shadow-px sr-only font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-100 focus:px-3 focus:py-2"
        >
          Skip to content
        </a>

        <SceneKeeper />
        <SiteHeader />
        <main id="content" className="relative flex h-full flex-col">
          {children}
        </main>
        <SiteFooter />
        <PrintCv />
        <Analytics />
        <WebMCP />
      </body>
    </html>
  );
}
