"use client";

// Spotlight Card, hand-built from the 21st.dev component's documented behaviour (jahed/spotlight-card:
// a glow that follows the pointer, driven by CSS custom properties). The CLI install was blocked
// in this session; see BUILD-STATE.md. Adapted for this site:
//  - the light is smoothed (lerp per frame) rather than glued to the pointer;
//  - --x / --y are set on the card itself, never on a parent, so only this card restyles;
//  - fine pointers only; touch screens and reduced motion get a still glow at the top (CSS);
//  - `step` (0-3) sets the glow strength, so the tiers read as a ladder up to Spotlight.
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

type Props = { step: number; href?: string; external?: boolean; className?: string; children: ReactNode; label?: string };

export function SpotlightCard({ step, href, external = false, className = "", children, label }: Props) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let target = { x: 0, y: 0 };
    let current = { x: 0, y: 0 };
    let inside = false;

    let last = 0;
    const tick = (now: number) => {
      // frame-rate independent smoothing: the same feel at 60 Hz and 120 Hz
      const dt = last ? Math.min(64, now - last) : 16.7;
      last = now;
      const k = 1 - Math.pow(1 - 0.16, dt / 16.7);
      current.x += (target.x - current.x) * k;
      current.y += (target.y - current.y) * k;
      el.style.setProperty("--x", `${current.x.toFixed(1)}px`);
      el.style.setProperty("--y", `${current.y.toFixed(1)}px`);
      const settled = Math.abs(target.x - current.x) < 0.3 && Math.abs(target.y - current.y) < 0.3;
      if (settled && !inside) {
        raf = 0;
        last = 0;
      } else raf = requestAnimationFrame(tick);
    };
    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onEnter = (e: PointerEvent) => {
      if (!fine.matches || reduced.matches || e.pointerType !== "mouse") return;
      inside = true;
      target = local(e);
      current = { ...target }; // start the light where the pointer came in, then follow
      el.dataset.active = "true";
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (!inside) return;
      target = local(e);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      inside = false;
      el.dataset.active = "false";
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const cls = `spot card ${className}`.trim();
  if (href && external) {
    return (
      <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} rel="noopener" className={cls} data-step={step} aria-label={label}>
        {children}
      </a>
    );
  }
  if (href) {
    return (
      <Link ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={cls} data-step={step} aria-label={label}>
        {children}
      </Link>
    );
  }
  return (
    <div ref={ref as React.Ref<HTMLDivElement>} className={cls} data-step={step}>
      {children}
    </div>
  );
}
