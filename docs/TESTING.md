# Test plan

The site is a static export with one content file, so the risk is concentrated in three places: a bad content edit, a page that renders wrongly at some width, and a link or asset that 404s under the GitHub Pages subpath. The plan puts automation where edits happen most (content) and keeps visual and live checks as a short manual pass before launch.

| Area | Type | How | When | Target |
|---|---|---|---|---|
| Content contract (`lib/content-schema.ts`) | Unit | `npm test` (node:test via tsx, `tests/content.test.ts`): typos, wrong types, cents, bad dates/times, unknown tier, duplicate ids, bad email, string flags | Every push (CI) and locally | Every rule in the schema has a failing case; messages name the field |
| Derived state (`lib/content.ts`) | Unit | Same file: pill label, progress %, sponsor href (page vs mailto), cause approval, hidden pages out of the nav, time line | Every push | Each content-driven switch tested both ways |
| Content gate in the build | Integration | `npm run validate` runs first in CI; `prebuild` runs it locally | Every build | A broken `site.json` never reaches Pages |
| Hidden pages | Integration | Build with flags false: `out/entertainment*`, `out/team*` absent, not in nav/footer/sitemap. Flip to true: present everywhere | Before launch, after any change to nav or postbuild | Section 10 item 6 |
| Fundraising states | Integration | Build with `raised: 150000`: pill, hero bar and Results all read $150,000 / 50% | Before launch | Section 10 item 7 |
| Layout | Visual (manual + scripted) | Screens at 1440, 1024, 768, 390, 320: no horizontal overflow, no overlap, tap targets ≥ 44 px | Before launch and after design changes | Section 10 item 5 |
| Design finish | Visual (tooling) | tasteskill `gate.mjs` on the empty-base-path build; `impeccable detect` and `critique` | Before launch | GATE: PASS, or OPEN with every item explained |
| Accessibility | Automated + manual | Lighthouse a11y; keyboard walk of the menu (Escape, focus trap, focus return), skip link, progressbar ARIA | Before launch | Lighthouse ≥ 90; menu passes the walk |
| Performance / SEO / best practices | Automated | Lighthouse mobile on `npm run serve` | Before launch | ≥ 90 each |
| Live links | Smoke | `npm run crawl -- https://<user>.github.io/<repo>/` after each deploy | After deploy | Zero internal 404s |

**Deliberately not tested:** Next.js framework behaviour, the kit's moment script (copied unchanged from the skill), and third-party pages the causes link to (listed by the crawler, not fetched).

**Gaps to close later:** no visual regression snapshots (worth adding once the final hero photo lands, so a photo swap can be compared), and no automated keyboard test of the menu (manual for now).
