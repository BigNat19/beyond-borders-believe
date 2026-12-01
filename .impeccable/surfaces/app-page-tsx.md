---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/results/page.tsx","app/info/page.tsx","app/sponsors/page.tsx","app/causes/page.tsx"]
---

## Scope

Public site of Beyond Borders Believe Charity Gala 2027: Home (`app/page.tsx`) plus Results, Info, Sponsors, Causes. Mode: **Persuade**.

## Audience, job, action

- Guelph businesses deciding whether to sponsor; families, alumni and neighbours checking date, venue, causes and progress.
- Primary action: Become a sponsor (to /sponsors until `sponsorship.contactEmail` is set, then a prefilled mailto). Secondary: See the causes.
- Proof on hand: Evolve raised $255,000 (Jan 17, 2026); the program has raised $1,199,052 since 2012; 770+ alumni. Nothing else is claimed.
- Constraints: client palette and hero layout pinned by the brief; one cleared placeholder photo only; no tickets, forms or video.

## Direction contract

THESIS: The site is the room on the night: a dark, formal evening set in type, where the ask (sponsor) always sits next to the proof (what students already raised). It refuses the charity-template arrangement of a full-bleed photo with a centred headline over three icon cards.

OWN-WORLD: Navy ground (#0B1A33, deep #07111F), gold as the one accent (#C9A14A / #E6C979), ivory text. Bodoni Moda display (didone, evening-programme register) over Hanken Grotesk text. Pill nav and pill buttons, 1px ivory hairlines, gold notch as the zero mark, a giant gold BELIEVE wordmark closing every page. No stars, sparkles, gradients on text or glass.

STORY: The visitor learns what the night is and who it helps, sees that the program is credible ($255,000 last year, $1.19 million overall), compares four tiers that climb to Spotlight, and presses Become a sponsor.

FIRST VIEWPORT: Desktop: pill nav (wordmark left, links centre, gold "Goal $300,000" pill right). Left 40% on solid navy: h1 "Beyond Borders Believe" with the word in gold, the headline line, one subline, "Saturday, January 16, 2027 · River Run Centre", the progress bar as a starting line, then Become a sponsor (gold) and See the causes. Right 60%: the hero photo, its left edge fading into navy, never under text. Mobile: photo 16:9 on top fading down, the same stack, full-width buttons, all inside 390x844.

FORM: Brief-pinned evening programme; seed: none (pinned) — "Dark gala: navy is the ground, gold is the accent" and "Hero (decided: build exactly this)". Signature interaction: the Spotlight tier cards' gold light that follows the pointer, smoothed, strongest on Spotlight. Motion grammar: one hero entrance (rise and fade, 40–80 ms non-uniform stagger, ease-out), one dealt type moment (word-highlight on the program statement), quiet press and hover.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Memorable moment

The program statement lighting up word by word to the gold "$1,199,052", and the BELIEVE wordmark under every page.

## Unresolved

Final hero photo, times, program lines, sponsorship email, sponsor names, performers, team, final event logo.
