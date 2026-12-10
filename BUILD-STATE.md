# Build state

Pick-up notes for whoever (or whichever session) continues this build. Keep it current.

Live: https://beyondbordersbelieve.ca/ (custom domain, GoDaddy DNS; the old github.io address redirects) · Repo: https://github.com/BigNat19/beyond-borders-believe

## Done
- Next.js 16 static export (App Router, TypeScript, Tailwind v4) on GitHub Pages via Actions; base path from `actions/configure-pages`.
- Content model: `content/site.json`, zod schema `lib/content-schema.ts`, one accessor `getContent()` in `lib/content.ts`. ADR: `docs/adr/001-content-model.md`.
- `CONTENT-GUIDE.md` for non-coders.
- Image pipeline (`scripts/build-images.mjs`, prebuild): hero AVIF/WebP/JPG (≤1600 px, never wider than source), share image, favicons.
- Hidden pages: `scripts/postbuild.mjs` removes `out/entertainment*`, `out/team*` while flags are false; also writes the prefetch payload names Next 16's client requests.
- Pages: Home, Past galas (Results removed 2026-12-07), Info, Sponsors, Causes, Entertainment (hidden), Team (hidden), 404, sitemap, robots.
- Tests: `npm test` (15 content tests, in CI). Live crawler: `npm run crawl -- <url>`. Plan: `docs/TESTING.md`. Deploy: `docs/DEPLOY-CHECKLIST.md`.
- Section 10 checks: 1 (broken content fails readably) ✓, 5 (5 widths, all pages) ✓, 6 (flags) ✓, 7 (raised 150000) ✓, 8 (Lighthouse ≥ 90) ✓, 9 (live crawl, 0 broken) ✓.
- Design gate: GATE: OPEN 27 after 3 rounds (most remaining items conflict with the brief or contradict each other).
- impeccable detect run and fixed; motion review (emil) applied.
- Client changes (Dec 1): hero photo is now full-bleed behind the text (navy shade keeps it readable; phones show it across the top), causes are spotlight boxes like the tiers, footer BELIEVE is centred and faded. The placeholder is 1206 px wide, so it shows slightly soft at full width; the final photo should be at least 1600 px wide.

## Next
- Done: impeccable critique (22/32, material fixes applied), DESIGN.md, tag `launch-ready` (f45a6d4). Next: hidden Entertainment and Team pages fill in as content arrives; polish.
- Team to supply: final hero photo, times, program lines, sponsorship email, approved cause text (Nash Dunlop first), sponsors, performers, team.

## Open decisions
- 21st.dev Spotlight Card CLI install was blocked by this session's permission check; the card is hand-built from the component's documented behaviour (`components/SpotlightCard.tsx`). To try the real one: `npx @21st-dev/cli add jahed/spotlight-card`.
- Who issues tax receipts (Bronze/Silver tiers promise one).
- The cause formerly called Guelph Wish Fund is now "Kids Wish Fund" (renamed at the team's request, 2026-12-10). The 2026 Evolve record keeps the name it had then.
