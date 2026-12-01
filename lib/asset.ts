// Every file in public/ goes through asset(), so the site works under a GitHub Pages subpath
// (/beyond-borders-believe/) and at the root of a custom domain or Vercel, with no code change.
// Next's basePath covers page links and /_next/ files; it does not touch <img src> or other
// public files when images are unoptimized, so this helper does.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function asset(path: string): string {
  if (/^(https?:|mailto:|data:)/.test(path)) return path;
  return BASE_PATH + (path.startsWith("/") ? path : "/" + path);
}

/** The site's public origin, e.g. https://user.github.io. Empty locally, so localhost is used. */
export const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_ORIGIN || "http://localhost:3000").replace(/\/$/, "");

/** Absolute URL for share tags and the sitemap: origin + asset(path). */
export function absolute(path: string): string {
  return SITE_ORIGIN + asset(path);
}
