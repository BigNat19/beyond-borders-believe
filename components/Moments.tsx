"use client";

// Mounts the page's dealt moment (tasteskill word-highlight) from the kit's own loader, copied
// unchanged into public/assets/moments. Runs after hydration, so the moment's word spans never
// collide with React's markup; mount() is idempotent per element, so client navigation is safe.
import { useEffect } from "react";
import { asset } from "@/lib/asset";

export function Moments() {
  useEffect(() => {
    let cancelled = false;
    const url = asset("/assets/moments/moments.js");
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url)
      .then((m: { mount?: (el: Element) => Promise<unknown> }) => {
        if (cancelled || !m.mount) return;
        document.querySelectorAll("[data-moment]").forEach((el) => m.mount!(el));
      })
      .catch(() => {
        /* the statement already reads in full ink without the moment */
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
}
