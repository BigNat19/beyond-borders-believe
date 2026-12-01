# Deploy checklist: Beyond Borders Believe site (GitHub Pages)

Every push to `main` builds and deploys automatically (`.github/workflows/deploy.yml`). A failed build never replaces the live site.

## Pre-deploy (launch, and any change to code rather than content)
- [ ] `npm test` passes (content contract and derived labels)
- [ ] `npm run build` passes locally (validates `site.json`, makes images, exports, removes hidden pages)
- [ ] Hidden pages absent from `out/` while their flags are false (`out/entertainment`, `out/team`)
- [ ] Screens checked at 1440, 1024, 768, 390, 320: no overflow, overlap or sub-44 px tap targets
- [ ] Lighthouse mobile ≥ 90 on Performance, Accessibility, Best Practices, SEO (`npm run serve`, then Lighthouse)
- [ ] `needsReview` items the team has not approved are acceptable to publish as they render (descriptions held back stay hidden)
- [ ] Rollback point exists: the last known-good commit is tagged (`launch-ready`)

## Deploy
- [ ] Push to `main`; watch **Actions → Deploy to GitHub Pages** to a green tick
- [ ] Open the live URL; confirm CSS, fonts and the hero photo load
- [ ] `npm run crawl -- https://bignat19.github.io/beyond-borders-believe/` reports zero broken internal links or assets
- [ ] Click through: Home → Become a sponsor → /sponsors; nav pill → /results; mobile menu opens, Escape closes

## Post-deploy
- [ ] Share the URL with the team; point content editors to `CONTENT-GUIDE.md`
- [ ] Update `BUILD-STATE.md`

## Rollback triggers
- Any page returns 404 or loses its styles on the live subpath
- The hero, nav pill or Results show a wrong fundraising figure
- "Become a sponsor" leads nowhere

## How to roll back
- **A bad content edit:** it never deploys (validation fails); fix the field and commit again.
- **A bad code change that did deploy:** revert it and push:

```powershell
git revert <bad-commit-sha>
git push
```

- **Back to the launch version exactly:** in GitHub, Actions → Deploy to GitHub Pages → Run workflow is not tag-aware, so restore the tag's tree onto `main`:

```powershell
git checkout launch-ready -- .
git commit -m "Roll back to launch-ready"
git push
```
