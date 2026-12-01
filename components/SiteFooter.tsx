import Link from "next/link";
import { asset } from "@/lib/asset";
import { getContent, navItems } from "@/lib/content";
import { Instagram } from "./icons";

export function SiteFooter() {
  const c = getContent();
  const items = [{ href: "/", label: "Home" }, ...navItems(c)];
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__grid">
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
      </div>
      <span className="footer__word" aria-hidden="true">
        {c.event.word.toUpperCase()}
      </span>
    </footer>
  );
}
