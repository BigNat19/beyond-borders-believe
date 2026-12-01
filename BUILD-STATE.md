# Build state

Pick-up notes for whoever (or whichever session) continues this build. Keep it current.

## Done
- Project scaffold: Next.js 16 (App Router, static export), TypeScript, Tailwind v4.
- Content model: `content/site.json` + zod schema (`lib/content-schema.ts`), one `getContent()` (`lib/content.ts`).
- Image pipeline (`scripts/build-images.mjs`, prebuild): hero AVIF/WebP/JPG, share image, favicons.
- Hidden pages: `scripts/postbuild.mjs` removes `out/entertainment*` and `out/team*` while their flags are false.
- Pages: Home, Results, Info, Sponsors, Causes, Entertainment (hidden), Team (hidden), 404, sitemap, robots.
- Deploy workflow: `.github/workflows/deploy.yml`.

## Next
- Repo + Pages live, then section 10 checks.

## Open decisions
- 21st.dev Spotlight Card CLI install was blocked by the session's permission check; the card is hand-built
  from the component's documented behaviour (`components/SpotlightCard.tsx`). To try the real one: `npx @21st-dev/cli add jahed/spotlight-card`.
