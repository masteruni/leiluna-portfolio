import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Outfit } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Loader } from "@/components/Loader";
import { Protect } from "@/components/Protect";
import { ScrollOrbit } from "@/components/ScrollOrbit";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Viewer } from "@/components/viewer/Viewer";
import { founders, profileLinks, services, site } from "@/content/site";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";
import "./styles/loader.css";
import "./styles/hero.css";
import "./styles/work.css";
import "./styles/stories.css";
import "./styles/library.css";
import "./styles/viewer.css";
import "./styles/story.css";
import "./styles/orbits.css";
import "./styles/close.css";

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], display: "swap" });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: "italic", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // What we do first, then who we are; every other page puts its own title in front of the name.
  title: {
    default: `Social media management and video editing | ${site.name}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    // Matches the share card: what we do first, in the site's own headline.
    title: `${site.name}: Social media that people stop for`,
    description: site.description,
    url: site.url,
    siteName: site.name,
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: `${site.name}: Social media that people stop for`, description: site.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f2ef" },
    { media: "(prefers-color-scheme: dark)", color: "#050506" },
  ],
  colorScheme: "dark light",
  // On Android the keyboard shrinks the layout instead of covering it, as it does on iOS (keeps the brief's fields in view).
  interactiveWidget: "resizes-content",
};

// Structured data: tells Google who the studio is, what it offers and who runs it, and which name to show for the site.
const about = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#studio`,
      name: site.name,
      url: site.url,
      email: site.email,
      description: site.description,
      slogan: site.headline.join(" "),
      logo: `${site.url}/brand/mark-ink.png`, // (search results show it on white)
      areaServed: "Worldwide",
      founder: founders.map((f) => ({ "@type": "Person", name: f.fullName, jobTitle: f.role })),
      makesOffer: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.blurb } })),
      ...(profileLinks.length ? { sameAs: profileLinks.map((s) => s.href) } : {}),
    },
    { "@type": "WebSite", "@id": `${site.url}/#site`, name: site.name, alternateName: site.short, url: site.url, publisher: { "@id": `${site.url}/#studio` } },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme attribute is set by the script below before React loads, hence suppressHydrationWarning.
    <html lang="en" suppressHydrationWarning className={`${outfit.variable} ${instrument.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      {/* (no height in `dvh`: it changes as an on-screen keyboard opens, and then the browser can't hold the page in place) */}
      <body className="grain overflow-x-clip">
        {/* without JavaScript: no intro (its curtain would never lift), and nothing waits hidden for its entrance */}
        <noscript>
          <style>{`[data-loader]{display:none!important}[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll>
          <Loader />
          <Protect />
          {children}
          <ScrollOrbit />
          <Viewer />
        </SmoothScroll>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(about) }} />
        <Analytics />
      </body>
    </html>
  );
}
