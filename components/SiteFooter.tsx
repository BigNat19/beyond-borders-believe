import Link from "next/link";
import { asset } from "@/lib/asset";
import { getContent, money, navItems } from "@/lib/content";
import { Instagram } from "./icons";
import { SponsorButton } from "./SponsorButton";

/** The closing screen on every page: the ask, the directory, and the giant event wordmark. */
export function SiteFooter() {
  const c = getContent();
  const items = [{ href: "/", label: "Home" }, ...navItems(c)];
  const lowest = Math.min(...c.sponsorship.tiers.map((t) => t.amount));
  return (
    <footer className="footer closing" aria-labelledby="close-title">
      <div className="wrap close__inner">
        <h2 id="close-title">Sponsor {c.event.name}</h2>
        <p className="lead">
          Sponsorship starts at <span className="money">{money(lowest)}</span>. Every tier comes with recognition, from social media to the gala
          program.
        </p>
        <div className="btn-row btn-row--stack">
          <SponsorButton />
        </div>
      </div>

      <div className="wrap footer__grid">
        {/* Stand-in logo (a JPG with a white box), shown as-is on an ivory badge; never redrawn. */}
        <span className="footer__badge">
          <img src={asset("/brand/bb-logo.jpg")} width={76} height={76} alt="Beyond Borders, established 2012" loading="lazy" decoding="async" />
        </span>
        <div>
          <nav className="footer__nav" aria-label="Footer">
            <ul>
              {items.map((i) => (
                <li key={i.href}>
                  <Link href={i.href}>{i.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="footer__credit">A Beyond Borders Leadership Program production · UGDSB</p>
        </div>
        <a className="footer__social" href={c.footer.instagram} rel="noopener">
          <Instagram />
          {c.footer.instagramHandle}
        </a>
      </div>

      <div className="wrap" aria-hidden="true">
        {/* Decoration only: drawn from data-word by CSS, so it is not read out or counted as text. */}
        <span className="footer__word" data-word={c.event.word.toUpperCase()} />
      </div>
    </footer>
  );
}
