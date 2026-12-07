"use client";

// A row of photos that scrolls sideways with snap points. Swipe or trackpad on its own; the
// arrow buttons move one photo at a time; the row is a focusable region, so arrow keys scroll it.
// No autoplay. Photos keep their own shape (portrait ones are narrower) at one shared height.
// Clicking (or pressing Enter on) a photo opens it large in a native <dialog>: Esc, the close
// button or a click outside the photo closes it, and the arrows or arrow keys step through.
import { useCallback, useEffect, useRef, useState } from "react";

export type Slide = { id: string; alt: string; width: number; height: number; avif: string; webp: string; jpg: string; src: string };

export function Carousel({ slides, label }: { slides: Slide[]; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState({ start: true, end: false, index: 0 });
  // where an arrow click is heading, so quick repeat clicks keep advancing mid-scroll
  const target = useRef<number | null>(null);
  const settle = useRef<number>(0);
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  const show = (i: number) => {
    setOpen(i);
    box.current?.showModal();
  };
  const step = (dir: 1 | -1) => setOpen((i) => (i === null ? i : (i + dir + slides.length) % slides.length));

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const items = [...el.children] as HTMLElement[];
    // the track is position: relative, so offsetLeft is measured from its edge; the first
    // photo's offset is the side padding that lines the row up with the page
    const pad = items[0]?.offsetLeft ?? 0;
    const x = el.scrollLeft + pad;
    let index = 0;
    items.forEach((li, i) => {
      if (li.offsetLeft <= x + 8) index = i;
    });
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    setAt({ start: el.scrollLeft <= 8, end, index: end ? items.length - 1 : index });
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => (target.current = null), 160);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const items = [...el.children] as HTMLElement[];
    const pad = items[0]?.offsetLeft ?? 0;
    const i = Math.max(0, Math.min(items.length - 1, (target.current ?? at.index) + dir));
    target.current = i;
    const next = items[i];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next.offsetLeft - pad, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="carousel">
      <ul ref={track} className="carousel__track" role="region" aria-label={label} tabIndex={0}>
        {slides.map((s, i) => (
          <li key={s.id} className="carousel__slide" style={{ aspectRatio: `${s.width} / ${s.height}` }}>
            <button type="button" className="carousel__open" onClick={() => show(i)} aria-label={`Enlarge photo ${i + 1} of ${slides.length}`}>
              <picture>
                <source type="image/avif" srcSet={s.avif} sizes="(min-width: 960px) 560px, 80vw" />
                <source type="image/webp" srcSet={s.webp} sizes="(min-width: 960px) 560px, 80vw" />
                <img src={s.src} srcSet={s.jpg} sizes="(min-width: 960px) 560px, 80vw" width={s.width} height={s.height} alt={s.alt} loading={i < 2 ? "eager" : "lazy"} decoding="async" draggable={false} />
              </picture>
            </button>
          </li>
        ))}
      </ul>
      <div className="wrap carousel__bar">
        <p className="carousel__count" aria-live="polite">
          <span className="money">{at.index + 1}</span> of {slides.length}
        </p>
        <div className="carousel__arrows">
          <button type="button" className="carousel__btn" aria-label="Previous photo" disabled={at.start} onClick={() => go(-1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M10 3L5 8l5 5" />
            </svg>
          </button>
          <button type="button" className="carousel__btn" aria-label="Next photo" disabled={at.end} onClick={() => go(1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M6 3l5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>

      <dialog
        ref={box}
        className="lightbox"
        aria-label="Enlarged photo"
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) box.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {open !== null && slides[open] && (
          <figure className="lightbox__fig">
            <picture key={slides[open].id}>
              <source type="image/avif" srcSet={slides[open].avif} sizes="92vw" />
              <source type="image/webp" srcSet={slides[open].webp} sizes="92vw" />
              <img src={slides[open].src} srcSet={slides[open].jpg} sizes="92vw" width={slides[open].width} height={slides[open].height} alt={slides[open].alt} />
            </picture>
            <figcaption>
              <span className="money">{open + 1}</span> of {slides.length}
            </figcaption>
          </figure>
        )}
        <button type="button" className="lightbox__btn lightbox__close" aria-label="Close" onClick={() => box.current?.close()}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
        <button type="button" className="lightbox__btn lightbox__prev" aria-label="Previous photo" onClick={() => step(-1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M10 3L5 8l5 5" />
          </svg>
        </button>
        <button type="button" className="lightbox__btn lightbox__next" aria-label="Next photo" onClick={() => step(1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M6 3l5 5-5 5" />
          </svg>
        </button>
      </dialog>
    </div>
  );
}
