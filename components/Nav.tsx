"use client";

// Sticky pill nav. Desktop: wordmark left, links centre, gold raised-pill right.
// Under 960px the links fold into a full-screen menu; the raised-pill stays visible.
// Menu: opens 250ms on a drawer curve, closes faster (200ms); Escape closes it; focus is
// trapped inside while open and returned to the button on close; the button reports its state.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { NavItem } from "@/lib/content";
import { LogoPair } from "./LogoPair";

type Props = {
  items: NavItem[];
  brandPrefix: string;
  brandWord: string;
  pillLabel: string;
  sponsorAction: ReactNode;
  instagram: { href: string; handle: string };
};

function isCurrent(pathname: string, href: string) {
  const strip = (p: string) => p.replace(/\/+$/, "") || "/";
  return strip(pathname) === strip(href);
}

export function Nav({ items, brandPrefix, brandWord, pillLabel, sponsorAction, instagram }: Props) {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // close when the route changes (a menu link was followed)
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const toggle = toggleRef.current;
    document.documentElement.style.overflow = "hidden";
    const focusables = () =>
      [toggle, ...Array.from(menu?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? [])].filter(
        (el): el is HTMLElement => Boolean(el),
      );
    // first link takes the focus
    requestAnimationFrame(() => menu?.querySelector<HTMLElement>("a[href]")?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(true);
        return;
      }
      if (e.key !== "Tab") return;
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === first || !list.includes(active as HTMLElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !list.includes(active as HTMLElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 960px)");
    const onWide = () => mq.matches && close(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onWide);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onWide);
    };
  }, [open, close]);

  const homeCurrent = isCurrent(pathname, "/");
  const resultsCurrent = isCurrent(pathname, "/results/");

  return (
    <>
      <header className="nav">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="nav__pill">
          <Link className="nav__brand" href="/" aria-label={`${brandPrefix} ${brandWord}, home`}>
            <LogoPair size={38} decorative />
            <span className="nav__brand-text">
              <span className="nav__brand-prefix">{brandPrefix}&nbsp;</span>
              <span className="nav__brand-word">{brandWord}</span>
            </span>
          </Link>
          <nav className="nav__center" aria-label="Main">
            <ul className="nav__links">
              <li>
                <Link className="nav__link" href="/" aria-current={homeCurrent ? "page" : undefined}>
                  Home
                </Link>
              </li>
              {items
                .filter((i) => i.href !== "/results/")
                .map((i) => (
                  <li key={i.href}>
                    <Link className="nav__link" href={i.href} aria-current={isCurrent(pathname, i.href) ? "page" : undefined}>
                      {i.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
          <div className="nav__end">
            <Link
              className="raised-pill money"
              href="/results/"
              aria-current={resultsCurrent ? "page" : undefined}
              aria-label={`Results: ${pillLabel}`}
            >
              {pillLabel}
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="nav__toggle"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => (open ? close(true) : setOpen(true))}
            >
              <span className="nav__toggle-lines" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div
        id="site-menu"
        ref={menuRef}
        className="menu"
        data-open={open}
        aria-hidden={!open}
        inert={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <nav aria-label="Menu">
          <ul className="menu__list">
            <li>
              <Link className="menu__link" href="/" aria-current={homeCurrent ? "page" : undefined} onClick={() => close(false)}>
                Home
              </Link>
            </li>
            {items.map((i) => (
              <li key={i.href}>
                <Link
                  className="menu__link"
                  href={i.href}
                  aria-current={isCurrent(pathname, i.href) ? "page" : undefined}
                  onClick={() => close(false)}
                >
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu__foot" onClick={() => close(false)}>
          {sponsorAction}
          <a className="footer__social" href={instagram.href} rel="noopener">
            Follow {instagram.handle} on Instagram
          </a>
        </div>
      </div>
    </>
  );
}
