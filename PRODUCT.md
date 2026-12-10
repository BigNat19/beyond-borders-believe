# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router) + TypeScript + Tailwind, `output: 'export'`, hosted on GitHub Pages under a repo subpath (`beyond-borders-believe`). Decided by the client brief. Must move to a custom domain or Vercel with zero code changes.

## Users

- **Local Guelph businesses** deciding whether to sponsor the gala. They need: what the night is, who it helps, proof it's credible, and the sponsor tiers with what each gets.
- **The Guelph community**: families, alumni, neighbours. They need the date, the venue, the causes, and where fundraising stands.

## Product Purpose

The public website for **Beyond Borders Believe Charity Gala 2027**, the student-produced capstone gala of Beyond Borders, a one-semester Grade 12 experiential-learning program (UGDSB, Centennial CVI, Guelph, Ontario). Success: businesses become sponsors. Primary action "Become a sponsor"; secondary "See the causes".

## Positioning

A gala planned and run by Grade 12 students, in its 14th year of a program that has raised $1,199,052 for the community. Last year's gala (Evolve) raised $255,000. This year's goal is $300,000.

## Operating Context

- Event: Saturday, January 16, 2027, River Run Centre, Woolwich Street, downtown Guelph. Times not yet confirmed.
- Content is edited by non-coders on github.com in one file (`content/site.json`); a separate admin site will later replace that file with a database.
- Fundraising total is updated by hand; after the gala the final total is shown.

## Capabilities and Constraints

- Pages: Home, Results, Info, Sponsors, Causes; Entertainment and Team exist but stay hidden until their flags are on.
- No tickets, donations, contact page, FAQ, forms or video in this build.
- No sponsorship email yet: "Become a sponsor" goes to /sponsors until one is set.
- Addresses: street and district only.
- Undecided: start/end times, programme lines, sponsorship email, cause descriptions (pending approval), sponsors, performers, team, final event logo, final hero photo, who issues tax receipts.

## Brand Commitments

- Event word **Believe** (a name, not a theme: no stars, sparkles, wish or faith motifs). Footer wordmark BELIEVE.
- Client palette: navy ground, gold accent, ivory text.
- Beyond Borders logo (stand-in JPG) used as-is; never redrawn.
- Voice: plain, warm, credible, Canadian spelling. Nothing invented.
- Money written as "$1.19 million" or "$1,199,052", never "$1.2 million".

## Evidence on Hand

- Program: founded 2012 by teacher Mike Parsons; 770+ alumni; $1,199,052 raised over 14 years.
- Evolve gala, January 17, 2026, River Run Centre: $255,000.
- Hero photo: `build-kit/hero-placeholder.jpg.JPG`, a night group shot of students at the OTTAWA sign. Cleared to use, but it is a **placeholder**: the team will replace it with a final photo via `hero.image`, so the layout and crop must survive a different photo. Used in the hero and the share image only.
- Causes: Nash Dunlop Community Fund, Children's Foundation of Guelph and Wellington, Kids Wish Fund (formerly Guelph Wish Fund). No splits between causes.
- Absent and never to be fabricated: testimonials, sponsor names, performer names, times, archive photos (minors; permission unconfirmed).

## Product Principles

1. Credibility before ask: show the track record next to the request.
2. Nothing invented; a missing fact reads as "coming soon", never a hole.
3. Editable by non-coders without breaking the site.
4. Respect for the causes, especially the Nash Dunlop fund: gentle, factual, no hype.

## Accessibility & Inclusion

WCAG AA contrast (gold on navy and navy on gold both), full keyboard support, reduced-motion support, 44 px tap targets.
