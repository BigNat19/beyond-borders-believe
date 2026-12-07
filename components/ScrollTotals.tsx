"use client";

// "Totals by year", told as you scroll: one gold bar, oldest gala first, ending on this year. The section is tall; a
// panel sticks to the screen while you scroll through it, and at each step the word, the year and
// the total change, the number counts to its new value and the bar grows or shrinks against an
// outline of this year's goal. The causes that year raised money for sit under the bar.
// Once you reach this year's gala it stays put, and the browser remembers it, so the next visit
// starts on this year's gala. The year marks under the panel jump to any year. Screen readers get the same years as a
// plain list (the moving panel is hidden from them). Reduced motion: no counting, no bar easing.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type TotalStep = {
  year: number;
  word: string;
  amount: number; // dollars (for this year's gala: raised so far)
  approx: boolean;
  causes: string[];
  meta: string;
  current?: boolean; // this year's gala, still raising
  unpublished?: boolean; // a gala on record whose total was never published
};

const SEEN = "bb-galas-seen"; // remembers that this browser has scrolled through the years once
const cad = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });
const fmt = (n: number) => cad.format(Math.round(n)).replace("CA", "");

export function ScrollTotals({ steps, goal, sponsorHref }: { steps: TotalStep[]; goal: number; sponsorHref: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(steps[0]?.amount ?? 0);
  const from = useRef(shown);
  // Once the reader reaches this year's gala the tall section folds to one screen, in place
  // (the page is moved by exactly the height removed, so nothing jumps). Believe then stays,
  // and scrolling back up moves the page normally with no stretch where nothing changes.
  // A year mark unfolds it again.
  const held = useRef(false);
  const tall = `${100 + steps.length * 34}vh`;
  const scale = Math.max(goal, ...steps.map((s) => s.amount));

  // which step is on screen: how far through the tall section the page has scrolled
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const run = el.offsetHeight - window.innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      const last = steps.length - 1;
      const k = Math.min(last, Math.floor(p * steps.length));
      if (held.current) return;
      // fold only while the panel is on screen (not when a link jumps right past the section)
      if (k === last && -r.top <= run + 1) {
        held.current = true;
        try {
          localStorage.setItem(SEEN, "1");
        } catch {}
        const top = window.scrollY + r.top; // the section's top: the panel looks exactly the same there
        el.style.height = "100vh";
        window.scrollTo({ top, behavior: "instant" });
      }
      setI(k);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    // seen it before on this browser: start already set on this year's gala, folded
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN) === "1";
    } catch {}
    if (seen && root.current) {
      held.current = true;
      root.current.style.height = "100vh";
      setI(steps.length - 1);
    } else read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [steps.length]);

  // count the number to the new step's total (ease-out, 600ms)
  useEffect(() => {
    const to = steps[i]?.amount ?? 0;
    const start = from.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || start === to) {
      from.current = to;
      setShown(to);
      return;
    }
    const t0 = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const k = Math.min(1, (now - t0) / 600);
      const v = start + (to - start) * (1 - Math.pow(1 - k, 3));
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [i, steps]);

  // a year mark scrolls the page to the middle of that year's stretch
  const jump = useCallback(
    (k: number) => {
      const el = root.current;
      if (!el) return;
      if (held.current) {
        held.current = false;
        el.style.height = tall;
      }
      const run = el.offsetHeight - window.innerHeight;
      const top = el.getBoundingClientRect().top + window.scrollY + ((k + 0.5) / steps.length) * run;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    },
    [steps.length, tall],
  );

  const s = steps[i];
  if (!s) return null;
  const width = `${Math.min(100, (s.amount / scale) * 100)}%`;

  return (
    <>
      <div ref={root} className="st" style={{ height: tall }}>
        <div className="st__panel" aria-hidden="true">
          <div className="wrap st__inner">
            <div className="st__top">
              <p className="st__year">{s.year}</p>
              <p className={`st__word${s.current ? " is-now" : ""}`} key={s.word}>
                {s.word}
              </p>
            </div>
            <p className="st__amount">
              {s.unpublished ? (
                <span className="st__of st__of--na">Total not published</span>
              ) : s.current && s.amount === 0 ? (
                <>
                  <span className="st__of">Goal </span>
                  <span className="money">{fmt(goal)}</span>
                </>
              ) : s.current ? (
                <>
                  <span className="money">{fmt(shown)}</span> <span className="st__of">raised of the {fmt(goal)} goal</span>
                </>
              ) : (
                <>
                  {s.approx && <span className="st__of">About </span>}
                  <span className="money">{fmt(shown)}</span>
                </>
              )}
            </p>
            <div className="st__bar">
              <span style={{ width }} />
            </div>
            <p className="st__key">The outline is this year&apos;s goal, {fmt(goal)}.</p>
            <div className="st__causes" key={`c-${s.year}`}>
              <p className="st__meta">{s.meta}</p>
              <p className="st__label">{s.current ? "Raising money for" : "Raised money for"}</p>
              <ul>
                {s.causes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              {s.current && (
                <Link className="btn btn--primary st__cta" href={sponsorHref} tabIndex={-1}>
                  Become a sponsor
                </Link>
              )}
            </div>
            <ol className="st__years">
              {steps.map((x, k) => (
                <li key={x.year}>
                  <button type="button" tabIndex={-1} className={k === i ? "is-on" : undefined} onClick={() => jump(k)}>
                    {x.year}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* the same years for screen readers */}
      <ol className="sr-only">
        {steps.map((x) => (
          <li key={x.year}>
            {x.year}, {x.word}: {x.unpublished ? "total not published" : x.current ? (x.amount > 0 ? `${fmt(x.amount)} raised so far of a ${fmt(goal)} goal` : `goal ${fmt(goal)}`) : `${x.approx ? "about " : ""}${fmt(x.amount)} raised`}. {x.meta}.
            {" "}
            {x.current ? "Raising money for" : "Raised money for"} {x.causes.join(", ")}.
          </li>
        ))}
      </ol>
    </>
  );
}
