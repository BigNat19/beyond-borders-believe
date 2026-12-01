"use client";

// The internal "Become a sponsor" link. On /sponsors/ itself (no contact email yet) it jumps to the
// note that explains how sponsorship contact will be announced, instead of reloading the page.
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function SponsorLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  const path = (usePathname() || "/").replace(/\/+$/, "") || "/";
  const target = href.replace(/\/+$/, "") || "/";
  if (path === target) {
    return (
      <a className={className} href="#sponsor-contact">
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={href}>
      {children}
    </Link>
  );
}
