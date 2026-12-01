# ADR-001: One validated JSON file as the content store

**Status:** Accepted
**Date:** 2026-12-01
**Deciders:** Beyond Borders gala team (content), site maintainer

## Context

The site must launch by December 3, 2026 on GitHub Pages (static hosting, no server). Non-coders on the student team will edit content (totals, sponsors, times) in the browser on github.com. A separate admin site with a database is planned and will replace the editing method later. A bad edit must never take the site down, and the move to a database should touch as little code as possible.

## Decision

All editable content lives in `content/site.json`. `lib/content-schema.ts` declares its shape with zod (strict objects, so a misspelled field fails), plus cross-checks (unique ids, sponsor tiers exist). `lib/content.ts` exposes one accessor, `getContent()`, plus pure helpers (money, dates, pill label, sponsor link). Every component reads through `getContent()`; nothing imports the JSON directly. Collections are arrays of objects with a stable `id`, matching future database tables. The build validates first, so a bad edit fails CI and GitHub Pages keeps the previous deploy live.

## Options considered

### Option A: validated JSON file + one accessor (chosen)

| Dimension | Assessment |
|---|---|
| Complexity | Low |
| Cost | Free (GitHub only) |
| Scalability | Fine for one event's content; not for many editors at once |
| Team familiarity | Editing a file on github.com, with a guide |

**Pros:** works with static hosting; every change is versioned and revertible; validation gives plain-English errors; one function to swap later.
**Cons:** JSON syntax is unforgiving for non-coders (mitigated by the guide and the validator's messages); no live preview before commit.

### Option B: headless CMS (e.g. a hosted editor)

| Dimension | Assessment |
|---|---|
| Complexity | Medium |
| Cost | Free tiers exist, with account and webhook setup |
| Scalability | Good |
| Team familiarity | New tool to learn, then thrown away for the planned admin site |

**Pros:** friendly editor. **Cons:** a third system to set up and retire in weeks; adds a build webhook and credentials.

### Option C: Markdown/MDX files per page

**Pros:** friendlier prose editing. **Cons:** structured data (tiers, sponsors, totals) fits badly; harder to map onto tables later.

## Trade-off analysis

The deciding factors are the deadline, static hosting and the planned database. Option A is the only one that adds no new service and keeps the future migration to a single function. Its weakness (JSON syntax) is contained by validation that fails safe.

## Consequences

- Easier: rollback (git history), auditing who changed what, swapping in a database (`getContent()` becomes an async fetch at build time; the schema can validate API responses too).
- Harder: simultaneous edits by several people (rare for this team).
- Revisit: when the admin site exists, change `getContent()` and retire `CONTENT-GUIDE.md`.

## Action items

1. [x] Schema, accessor and validate step (`npm run validate`, first CI step).
2. [x] `CONTENT-GUIDE.md` with one worked example per common task.
3. [ ] When the admin site ships: point `getContent()` at its API and keep the zod schema as the contract.
