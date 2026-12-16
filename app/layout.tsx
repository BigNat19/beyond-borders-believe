import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Nav } from "@/components/Nav";
import { Preloader } from "@/components/Preloader";
import { SiteFooter } from "@/components/SiteFooter";
import { SponsorButton } from "@/components/SponsorButton";
import { absolute, asset, BASE_PATH, SITE_ORIGIN } from "@/lib/asset";
import { getContent, navItems, pillLabel } from "@/lib/content";
import "./globals.css";

const display = localFont({
  src: "./fonts/bodoni-moda-latin.woff2",
  weight: "400 900",
  style: "normal",
  variable: "--ff-display",
  display: "swap",
  fallback: ["Didot", "Georgia", "serif"],
});

const text = localFont({
  src: "./fonts/hanken-grotesk-latin.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--ff-text",
  display: "swap",
  fallback: ["Segoe UI", "system-ui", "sans-serif"],
});

export function generateMetadata(): Metadata {
  const c = getContent();
  const when = new Date(c.event.date + "T12:00:00Z").toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  // Written for search results: the exact names people search for ("Beyond Borders Believe",
  // "Beyond Borders charity gala") appear early.
  const description = `${c.event.fullTitle}, the Beyond Borders charity gala in Guelph: a student-led evening on ${when} at the ${c.event.venue}, raising money for ${c.causes.length} local causes. Sponsorship and event details.`;
  return {
    metadataBase: new URL(SITE_ORIGIN + BASE_PATH + "/"),
    title: { default: `${c.event.fullTitle} · Guelph`, template: `%s · ${c.event.name} Charity Gala` },
    description,
    applicationName: c.event.name,
    openGraph: {
      type: "website",
      locale: "en_CA",
      siteName: c.event.fullTitle,
      title: c.event.fullTitle,
      description,
      url: absolute("/"),
      images: [{ url: absolute("/og.jpg"), width: 1200, height: 630, alt: c.hero.alt }],
    },
    twitter: { card: "summary_large_image", title: c.event.fullTitle, description, images: [absolute("/og.jpg")] },
    icons: { icon: asset("/favicon.png"), apple: asset("/apple-touch-icon.png") },
    other: { "site-kind": "other", "page-type": "place", "page-kind": "place" },
  };
}

export const viewport: Viewport = {
  themeColor: "#0B1A33",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// The opening logo (components/Preloader) shows once per browser tab: html.pl-on shows it, and
// --pl-d holds the hero's entrance back until the logo has turned (2250 ms).
// The hero's entrance runs once: html.m-enter lets its CSS hide the start frame, and only a
// script can set it, so the hero stands whole without scripts. m-entered ends it for later visits.
const enterScript =
  "(function(h){var d=0;try{if(!sessionStorage.getItem('bb-intro')){sessionStorage.setItem('bb-intro','1');d=2250;h.classList.add('pl-on');setTimeout(function(){h.classList.remove('pl-on')},2700)}}catch(e){}h.style.setProperty('--pl-d',d+'ms');h.classList.add('m-enter');setTimeout(function(){h.classList.add('m-enter-done')},700+d);setTimeout(function(){h.classList.add('m-entered')},2400+d)})(document.documentElement)";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const c = getContent();
  const word = c.event.word;
  const prefix = c.event.name.endsWith(word) ? c.event.name.slice(0, -word.length).trim() : c.event.name;
  return (
    <html lang="en-CA" data-type="place" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: enterScript }} />
      </head>
      <body>
        <Preloader />
        <Nav
          items={navItems(c)}
          brandPrefix={prefix}
          brandWord={word}
          pillLabel={pillLabel(c)}
          sponsorAction={<SponsorButton className="btn btn--primary" />}
          instagram={{ href: c.footer.instagram, handle: c.footer.instagramHandle }}
        />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
