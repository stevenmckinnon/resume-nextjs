import { PrintCv } from "@/components/print-cv";
import { SiteFooter } from "@/components/site-footer";
import { SiteAside } from "@/components/site-aside";
import { WebMCP } from "@/components/webmcp";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import "./globals.css";

// Self-hosted rather than through next/font/google, whose Turbopack loader
// intermittently failed both `next dev` and `next build` here with "queries have
// exactly one entry". All are cut to the latin subset and are under the SIL Open
// Font License; each licence sits beside its file. Instrument Serif sets the
// headings and Instrument Sans the rest. Martian Mono is for commands, and it
// and Bricolage Grotesque are what Snag's demo is set in, so neither preloads.
//
// These deliberately do NOT claim the --font-sans / --font-mono names. Those are
// Tailwind theme tokens, and a token defined as `var(--font-sans)` that resolves
// against a property of the same name is a circular reference: the declaration
// is dropped and the typeface silently never applies. Keep the loader variables
// and the theme tokens on separate names, and map one to the other in
// globals.css.
const fontSans = localFont({
  src: "./fonts/InstrumentSans-latin.woff2",
  weight: "400 700",
  variable: "--font-instrument-sans",
  display: "swap",
});

const fontSerif = localFont({
  src: "./fonts/InstrumentSerif-latin.woff2",
  weight: "400",
  variable: "--font-instrument-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const fontSnag = localFont({
  src: "./fonts/BricolageGrotesque-latin.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
  display: "swap",
  preload: false,
});

const fontCode = localFont({
  src: "./fonts/MartianMono-latin.woff2",
  weight: "100 800",
  variable: "--font-martian",
  display: "swap",
  // The generated fallback is Arial. Until this loads, the machine's own
  // monospace (named in globals.css) is closer.
  adjustFontFallback: false,
  preload: false,
});

// The hex of --paper.
export const viewport: Viewport = {
  themeColor: "#e8e9e7",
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
    // `html { @apply font-sans }` rule in globals.css can resolve them.
    <html
      lang="en-GB"
      className={cn(
        fontSans.variable,
        fontSerif.variable,
        fontSnag.variable,
        fontCode.variable,
      )}
    >
      <body className="bg-background text-foreground selection:bg-ink selection:text-paper relative min-h-dvh font-sans antialiased">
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
          className="focus:bg-ink focus:text-paper sr-only font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-100 focus:px-3 focus:py-2"
        >
          Skip to content
        </a>

        {/* The aside is a column of its own from `lg`, and stays put while the
            page scrolls beside it. Under that it is the top of the page. */}
        <div className="border-rule mx-auto max-w-[1440px] min-[1440px]:border-x lg:grid lg:grid-cols-[288px_minmax(0,1fr)]">
          <SiteAside />
          <div className="@container min-w-0">
            <main id="content">{children}</main>
            <SiteFooter />
          </div>
        </div>
        <PrintCv />
        <Analytics />
        <WebMCP />
      </body>
    </html>
  );
}
