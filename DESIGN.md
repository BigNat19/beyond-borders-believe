---
name: Beyond Borders Believe
description: A student-run charity gala in Guelph, set as a dark, formal evening programme in navy, gold and ivory.
colors:
  navy: "#0b1a33"
  navy-deep: "#07111f"
  navy-lift: "#102342"
  gold: "#c9a14a"
  gold-light: "#e6c979"
  ivory: "#f4efe4"
  ivory-muted: "#bcc4d4"
  line: "rgb(244 239 228 / 0.14)"
  line-strong: "rgb(244 239 228 / 0.28)"
typography:
  display:
    fontFamily: "Bodoni Moda, Bodoni 72, Didot, Georgia, serif"
    fontSize: "clamp(2.6rem, 1.6rem + 3.6vw, 4.75rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Bodoni Moda, Bodoni 72, Didot, Georgia, serif"
    fontSize: "clamp(2rem, 1.5rem + 1.9vw, 3.25rem)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Bodoni Moda, Bodoni 72, Didot, Georgia, serif"
    fontSize: "clamp(1.5rem, 1.25rem + 0.9vw, 2rem)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Hanken Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.05rem + 0.3vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Hanken Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Hanken Grotesk, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.01em"
rounded:
  sm: "8px"
  md: "14px"
  lg: "22px"
  pill: "999px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "64px"
  s-9: "96px"
  s-10: "128px"
  gutter: "clamp(20px, 5vw, 80px)"
  section-y: "clamp(72px, 9vw, 128px)"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.navy}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.gold-light}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ivory}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "52px"
  button-secondary-hover:
    textColor: "{colors.gold-light}"
  nav-pill:
    backgroundColor: "{colors.navy-deep}"
    rounded: "{rounded.pill}"
    height: "64px"
  nav-goal-pill:
    backgroundColor: "transparent"
    textColor: "{colors.gold-light}"
    rounded: "{rounded.pill}"
    padding: "0 18px"
    height: "46px"
  tier-card:
    backgroundColor: "{colors.navy-lift}"
    rounded: "{rounded.lg}"
    padding: "clamp(20px, 2vw, 28px)"
  note:
    textColor: "{colors.ivory}"
    rounded: "{rounded.md}"
    padding: "24px 32px"
---

# Design System: Beyond Borders Believe

## Overview

**Creative North Star: "The Room on the Night"**

The site is the gala itself, seen after dark: a navy room, ivory type, and gold reserved for the things that matter (the event word, money, the ask). It reads like a printed evening programme. Didone display type carries the formality; a plain grotesk carries every fact. Pages are type-led and generous, one idea per screen, with sections that fill the viewport and hand off across 1px ivory hairlines.

The ask and the proof travel together. Wherever the gold primary button appears, the track record (raised amounts, the progress line) sits within the same view. Depth is quiet: tonal steps of navy, hairlines, and one lit material, the gold light that follows the pointer across the sponsorship cards and grows stronger up the tier ladder.

Motion is ceremonial and brief: one rise-and-fade entrance for the hero, one word-by-word highlight on the program statement, a progress fill that runs once, and small press and hover responses everywhere else. Every page closes on the same screen: the ask, the directory, and a giant gold BELIEVE wordmark.

**Key Characteristics:**
- Navy ground, gold as the single accent, ivory text; dark-only (`color-scheme: dark`).
- Bodoni Moda at weight 500 for headings, names and money; Hanken Grotesk for everything read.
- Pills for every control: nav bar, buttons, goal pill, menu toggle, progress track.
- 1px ivory hairlines (14% and 28%) instead of boxes and shadows.
- Full-viewport sections, alternating navy and navy-deep.
- One signature material: the pointer-following gold spotlight on tier cards.

## Colors

A three-colour evening palette: deep navy for the room, a warm antique gold for emphasis, and a soft ivory for type.

### Primary
- **Antique Gold** (gold): the one accent. Primary button fill, the goal pill border, the progress zero dot and bar start, the hero date separator, tick icons, selection highlight, and the BELIEVE wordmark.
- **Candlelight Gold** (gold-light): gold as text and as the hover state. The event word in the hero and nav, money figures, inline links, card calls to action, the focus ring, and the primary button's hover fill.

### Neutral
- **Gala Navy** (navy): the page ground and the text colour on gold.
- **Midnight Navy** (navy-deep): the alternating section ground, the nav pill, the full-screen menu, and the footer.
- **Lifted Navy** (navy-lift): card and photo-placeholder surfaces that sit one step above the ground.
- **Programme Ivory** (ivory): headings and primary text.
- **Muted Ivory** (ivory-muted): a navy-tinted ivory for leads, labels, descriptions and inactive nav links (about 10:1 on navy).
- **Hairline** (line) and **Strong Hairline** (line-strong): ivory at 14% and 28%, used for every divider, card border and secondary button border.

### Named Rules
**The One Accent Rule.** Gold is the only hue besides navy and ivory. It marks the event word, money, the ask and focus; it is never a background for large areas other than the primary button.

**The Gold-Means-Value Rule.** Money figures and the event word take gold-light; ordinary emphasis stays ivory. A gold word should always be worth looking at.

## Typography

**Display Font:** Bodoni Moda (with Bodoni 72, Didot, Georgia, serif), self-hosted variable woff2
**Body Font:** Hanken Grotesk (with Segoe UI, system-ui, sans-serif), self-hosted variable woff2

**Character:** A high-contrast didone for the evening-programme register, set at a calm medium weight with slight negative tracking, over a clean, warm grotesk that keeps facts, labels and buttons plain.

### Hierarchy
- **Display** (500, clamp 2.6rem to 4.75rem, 1): the hero title only. The headline line below it is the same face at half size, weight 400.
- **Page heading** (500, clamp 2.4rem to 4rem, 1.06): page-head h1 (max 18ch) and the closing band h2 (max 16ch).
- **Headline** (500, clamp 2rem to 3.25rem, 1.06): section h2s and the program statement (line-height 1.16, max 24ch).
- **Title** (500, clamp 1.5rem to 2rem, 1.06): h3s, tier amounts (scaled up the ladder by 1, 1.1, 1.2, 1.38).
- **Oversized figures** (500, Bodoni): the night's date (up to 4.5rem, -0.025em), the results figure (up to 7.5rem, line-height 0.95, gold-light), and the footer wordmark (min(15.2vw, 15rem), gold, uppercase).
- **Lead** (400, clamp 1.125rem to 1.3rem, 1.55): muted intro paragraphs, max 40rem.
- **Body** (400, 1.0625rem, 1.6): running text; `text-wrap: pretty` on paragraphs, `balance` on headings.
- **Label** (600, 0.9375rem, 0.01em): tier names, card calls to action, definition-list terms (those at 400, muted). Sentence case, never uppercase.

### Named Rules
**The Serif-for-Names Rule.** Bodoni is for headings, names, dates, money, the wordmarks and the full-screen menu rows. Buttons, nav-bar links, labels and paragraphs are always Hanken Grotesk.

**The Tabular Money Rule.** Every money figure carries the `money` treatment (tabular, lining numerals).

## Layout

Content sits in a centred column of `min(100% - 2 × gutter, 1240px)` with a fluid gutter (20px to 80px). Spacing steps through a 4-based scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128). Sections pad by `clamp(72px, 9vw, 128px)`; home-page sections are full-screen (`min-height: 100vh - nav height`) with content centred vertically, and the footer is a full screen too.

The hero is a fixed split on desktop: copy in the left 40% on solid navy, the photo absolutely placed in the right 60%, masked to fade left and at top and bottom so it never sits under text. Below 960px the photo goes 16:9 on top, fading down, with the copy stacked beneath; button rows stack full-width below 640px.

Breakpoints observed: 400px (smallest hero type), 520px (nav brand prefix hidden), 640px (buttons stack, nav 56px), 768px (two-column grids collapse), 900px (facts to one column), 960px (nav links collapse to the menu; hero split), 1100px (tier grid from 4 to 2 columns). Grids in use: four tier cards, three fact columns, two statement columns, a 12-column footer, and auto-fill people and sponsor walls.

## Elevation & Depth

Flat by default. Depth comes from navy tonal steps (navy-deep below, navy, navy-lift above) and hairline borders. There are only two shadows, and the gold spotlight is the one lit surface.

### Shadow Vocabulary
- **Floating nav** (`box-shadow: 0 12px 32px -18px rgb(0 0 0 / 0.7)`): under the sticky pill nav only, so it lifts off the content scrolling beneath it.
- **Zero-dot halo** (`box-shadow: 0 0 0 3px var(--navy)`): a navy ring cutting the gold zero dot out of the progress track.

### Named Rules
**The Light-Not-Shadow Rule.** Emphasis is light, not elevation: the tier cards glow gold (a radial wash and a lit 1px rim) rather than rising on shadows. Strength climbs with the tier (0.5, 0.62, 0.8, 1), and Spotlight also gets a wider light and a gold-tinted border. Touch screens and reduced motion get a still glow at the top of each card.

## Shapes

Two shape families. Every control is a full pill (999px): nav bar, nav links, buttons, goal pill, menu toggle, skip link, progress track. Surfaces are softly rounded: cards at 22px, notes, photos and the sponsor wall at 14px. Circles appear only as markers: the gold zero dot, the 4px date separator, and the ivory logo badge. Dividers are 1px ivory hairlines; there are no thick rules or offset borders.

## Components

### Buttons
Confident pills with a quiet press.
- **Shape:** full pill (999px), 52px tall, 26px side padding, Hanken Grotesk 600 at 1rem.
- **Primary:** gold fill, navy text. The only gold-filled control; used for "Become a sponsor".
- **Secondary:** transparent with a strong-hairline border and ivory text.
- **Hover / Focus:** primary lightens to gold-light; secondary's border turns gold and its text gold-light (180ms ease-out, fine pointers only). Press scales to 0.97 (160ms). Focus is a 2px gold-light outline offset 3px.
- **Row:** 12px gap; stacks full-width under 640px.

### Navigation
- **Style:** a sticky floating pill (64px, 56px on phones) on navy-deep with a hairline border and the floating shadow, inset by the page gutter. Three columns: wordmark left (Bodoni 500, event word in gold-light), links centre, actions right.
- **Links:** muted ivory, 0.9375rem 500, pill-shaped 44px targets; hover goes ivory; the current page gets ivory text on a 7% ivory wash.
- **Goal pill:** a gold-outlined pill with gold-light text (the fundraising goal), with a 12% gold wash on hover and 16% when current.
- **Mobile:** below 960px links fold into a 46px pill toggle whose two lines cross into an X; it opens a full-screen navy-deep menu that wipes down with a clip-path (250ms drawer curve in, 200ms out), listing links as large Bodoni rows between hairlines.

### Tier card (signature component)
- **Corner Style:** 22px.
- **Background:** navy-lift with a hairline border; Spotlight (top tier) adds a subtle top-down navy gradient and a gold-tinted border.
- **Content:** muted label tier name, Bodoni amount growing up the ladder, a hairline-topped benefit list with gold ticks, and a gold-light call to action pinned to the bottom.
- **Behaviour:** the pointer-following gold light, smoothed per frame; linked cards lift 2px on hover and press to 0.985.

### Progress line
A 10px pill track (16px in the large variant) with a hairline inset, a gold-to-gold-light fill scaled to the raised ratio, faint ivory ticks, and a 16px gold dot at zero so an empty bar reads as a starting line. The fill runs once on entrance (900ms, ease-in-out, 320ms delay).

### Cause list
A type-led list, no cards: each cause is a Bodoni name (up to 2.5rem) with a muted description and a gold-light "go" link, separated by strong hairlines. On hover a 1px gold-light underline draws in under the name (240ms).

### Note
A callout for pending information: 14px corners, a gold border at 45%, a 6% gold wash, ivory text, max 46rem.

### Closing footer
A full-screen navy-deep band on every page: the sponsor ask (page heading, lead, primary button), a 12-column row with the ivory logo badge, footer links and Instagram, and the giant gold BELIEVE wordmark bleeding off the bottom edge.

## Do's and Don'ts

### Do:
- **Do** keep gold to the event word, money, the ask, focus and the wordmark; everything else is navy and ivory.
- **Do** put proof (raised amounts, the progress line) in the same view as every primary sponsor button.
- **Do** use a full pill (999px) for every interactive control and 22px or 14px corners for surfaces.
- **Do** separate content with 1px ivory hairlines (line at 14%, line-strong at 28%) and navy tonal steps rather than shadows.
- **Do** set headings, names, dates, money and wordmarks in Bodoni Moda 500 with -0.015em tracking, and everything else in Hanken Grotesk.
- **Do** use the motion tokens: ease-out `cubic-bezier(0.23, 1, 0.32, 1)` for state changes (160 to 240ms), ease-in-out for the progress fill, the drawer curve for the menu, and press scales of 0.97.
- **Do** gate hover effects behind `(hover: hover) and (pointer: fine)` and give every motion a reduced-motion fallback.
- **Do** keep tap targets at least 44px.
- **Do** end every page on the closing footer with the BELIEVE wordmark.

### Don't:
- **Don't** use stars, sparkles, wish or faith motifs; Believe is a name, not a theme.
- **Don't** put gradients on text or use glass or blur effects.
- **Don't** add a hue beyond navy, gold and ivory.
- **Don't** put text over the hero photo; it fades into navy beside the copy.
- **Don't** set buttons, nav-bar links or labels in the display serif, or set labels in uppercase.
- **Don't** add drop shadows to cards; the gold light is their emphasis.
- **Don't** redraw or recolour the Beyond Borders logo; show it as-is on the ivory badge.
