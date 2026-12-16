// The shape of content/site.json. Every field the site shows is declared here, so a typo in a
// field name, a missing field or a wrong type stops the build with a plain-English message
// instead of publishing a broken page. Objects are strict: an unknown (misspelled) key fails.
//
// Collections are arrays of objects with a stable `id`, so each maps 1:1 onto a database
// table when the admin site replaces this file. Keep this file free of Next.js imports: the
// validate script and the build both use it.
import { z } from "zod";

// An error message that says "missing" when the field is absent, else the given hint.
const e = (hint: string) => ({
  error: (issue: { input?: unknown }) =>
    issue.input === undefined ? "this field is missing. Add it back (CONTENT-GUIDE.md shows the shape)." : hint,
});

const id = z
  .string(e("must be text, like \"bronze\""))
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "must be lowercase letters, numbers and dashes, like \"nash-dunlop\"");

const dollars = z
  .number(e("must be a number of whole dollars with no $ sign or commas, like 300000"))
  .int("must be whole dollars, with no cents")
  .nonnegative("can't be negative");

const isoDate = z
  .string(e("must be a date in quotes, like \"2027-01-16\""))
  .regex(/^\d{4}-\d{2}-\d{2}$/, "must be a date written YEAR-MONTH-DAY, like \"2027-01-16\"")
  .refine((s) => !Number.isNaN(Date.parse(s + "T12:00:00Z")), "is not a real calendar date");

const time = z
  .string(e("must be a time in quotes, like \"18:00\", or null"))
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "must be a 24-hour time, like \"18:00\" for 6 pm")
  .nullable();

const webUrl = z
  .string(e("must be a web address in quotes"))
  .refine((s) => s === "" || /^https?:\/\/\S+$/.test(s), "must start with https:// (or be \"\" to leave it empty)");

const publicPath = z
  .string(e("must be a file path in quotes, like \"/images/hero.jpg\""))
  .regex(/^\/[A-Za-z0-9._\-/]+$/, "must start with / and point to a file in the public folder, like \"/images/hero.jpg\"");

/** The 12 private boxes in the River Run Centre Main Stage, from its seating plan:
 *  orchestra boxes A-C and balcony boxes A-C on each side (A nearest the stage). */
export const BOX_IDS = [
  "orchestra-left-a", "orchestra-left-b", "orchestra-left-c", "orchestra-right-a", "orchestra-right-b", "orchestra-right-c",
  "balcony-left-a", "balcony-left-b", "balcony-left-c", "balcony-right-a", "balcony-right-b", "balcony-right-c",
] as const;
export type BoxId = (typeof BOX_IDS)[number];

/** Every place a perk can show up on the venue map (components/VenueMap.tsx draws them). */
export const SPOTS = [
  "hall-banner", "slideshow", "stage", "seats", "showroom-banner", "program", "entrance-banner",
  "online-social", "online-featured", "online-posts", "online-videos", "after-plaque", "after-tax",
] as const;

const flag = z.boolean(e("must be true or false, with no quotes"));
const text = (example: string) => z.string(e(`must be text in quotes, like "${example}"`));
const needsReview = flag.default(true);

export const siteSchema = z.strictObject({
  event: z.strictObject({
    word: text("Believe").min(1, "can't be empty"),
    name: text("Beyond Borders Believe").min(1, "can't be empty"),
    fullTitle: text("Beyond Borders Believe Charity Gala 2027").min(1, "can't be empty"),
    date: isoDate,
    startTime: time,
    endTime: time,
    venue: text("River Run Centre").min(1, "can't be empty"),
    venueArea: text("35 Woolwich Street, Guelph, ON N1H 3V1").min(1, "can't be empty"),
    directionsUrl: webUrl,
    programLines: z.array(text("Silent auction").min(1, "can't be an empty line"), e("must be a list in square brackets, like [\"Student speeches\", \"Silent auction\"]")),
    isComplete: flag,
  }),
  fundraising: z.strictObject({
    raised: dollars,
    goal: dollars.refine((n) => n > 0, "must be more than 0"),
    updatedAt: isoDate,
  }),
  hero: z.strictObject({
    image: publicPath,
    objectPosition: text("50% 40%").regex(/^\d{1,3}% \d{1,3}%$/, "must be two percentages, like \"50% 40%\" (across, then down)"),
    crop: z
      .strictObject({
        top: z.number(e("must be a number from 0 to 45")).min(0).max(45),
        bottom: z.number(e("must be a number from 0 to 45")).min(0).max(45),
      })
      .default({ top: 0, bottom: 0 }),
    alt: text("Students in front of the OTTAWA sign at night").min(10, "must describe who is in the photo"),
    headline: text("A student charity gala in Guelph").min(1, "can't be empty"),
    subline: text("One evening…").min(1, "can't be empty"),
    needsReview,
  }),
  causes: z
    .array(
      z.strictObject({
        id,
        name: text("Kids Wish Fund").min(1, "can't be empty"),
        description: text("One factual line from the charity's own site"),
        url: webUrl,
        needsReview,
      }),
    )
    .min(1, "needs at least one cause"),
  sponsorship: z.strictObject({
    contactEmail: z
      .string(e("must be an email address in quotes, or \"\" while there isn't one"))
      .refine((s) => s === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s), "must be a full email address, like \"sponsors@example.ca\", or \"\""),
    contactPhone: z
      .string(e("must be a phone number in quotes, like \"519-555-0123\", or \"\""))
      .refine((s) => s === "" || /^\+?[0-9][0-9 ().-]{6,}$/.test(s), "must be a phone number like \"519-555-0123\", or \"\"")
      .default(""),
    formEmail: z
      .string(e("must be the email address the sponsor form sends to, in quotes"))
      .refine((s) => s === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) || /^[a-f0-9]{20,}$/i.test(s), "must be a full email address (or the form alias FormSubmit gives you), or \"\"")
      .default(""),
    // Forminit form ID (app.forminit.com → the form → Form ID, form in Public mode). When set, the
    // sponsor form posts to Forminit; formEmail (FormSubmit) is only used while this is "".
    formId: z
      .string(e("must be the Forminit Form ID in quotes, or \"\""))
      .refine((s) => s === "" || /^[A-Za-z0-9_-]{3,}$/.test(s), "must be the Form ID from Forminit (letters, numbers, - and _), or \"\"")
      .default(""),
    emailSubject: text("Sponsoring Beyond Borders Believe").min(1, "can't be empty"),
    // Donations under the lowest tier: a payment page (School Cash Online). "" hides the "Donate online" box.
    donateUrl: z
      .string(e("must be a web address in quotes, starting with https://, or \"\""))
      .refine((s) => s === "" || /^https:\/\/\S+$/.test(s), "must start with https://, or be \"\"")
      .default(""),
    // which Main Stage box(es) the box-ticket sponsor gets; empty = not decided yet (all boxes shown)
    boxes: z
      .array(z.enum(BOX_IDS, e(`must be one of the Main Stage boxes: ${BOX_IDS.join(", ")}`)))
      .default([]),
    perks: z
      .array(
        z.strictObject({
          id,
          label: text("Main hall banner").min(1, "can't be empty"),
          spot: z.enum(SPOTS, e(`must be one of the map spots: ${SPOTS.join(", ")}`)),
          replaces: z.array(id).optional(),
        }),
      )
      .min(1, "needs at least one perk"),
    tiers: z
      .array(
        z.strictObject({
          id,
          name: text("Gold").min(1, "can't be empty"),
          amount: dollars,
          orMore: flag,
          perks: z.array(id).min(1, "needs at least one perk id from sponsorship.perks"),
          needsReview,
        }),
      )
      .min(1, "needs at least one tier"),
  }),
  sponsors: z.array(
    z.strictObject({
      id,
      name: text("Example Bakery").min(1, "can't be empty"),
      tierId: id,
      logo: publicPath.optional(),
      url: webUrl.optional(),
    }),
  ),
  pastSupporters: z.array(z.strictObject({ id, name: text("Example Bakery").min(1, "can't be empty") })),
  entertainment: z.strictObject({
    visible: flag,
    performers: z.array(
      z.strictObject({
        id,
        name: text("Performer name").min(1, "can't be empty"),
        line: text("One line about the act"),
        photo: publicPath.optional(),
        photoAlt: text("Who is in the photo").optional(),
      }),
    ),
  }),
  team: z.strictObject({
    visible: flag,
    headline: text("The students and teachers putting on the night").min(1, "can't be empty"),
    intro: text("One or two sentences about the class"),
    photo: publicPath.optional(),
    photoAlt: text("Who is in the group photo").optional(),
    objectPosition: text("50% 50%").regex(/^\d{1,3}% \d{1,3}%$/, "must be two percentages, like \"50% 50%\"").default("50% 50%"),
    needsReview,
    members: z.array(
      z.strictObject({
        id,
        name: text("First Last").min(1, "can't be empty"),
        role: text("Gala co-chair").min(1, "can't be empty"),
        group: z.enum(["student", "teacher"], e("must be \"student\" or \"teacher\"")).default("student"),
        headshot: publicPath.optional(),
      }),
    ),
  }),
  gallery: z.array(z.strictObject({ id, src: publicPath, alt: text("What the photo shows").min(1) })),
  program: z.strictObject({
    founded: z.number().int().min(1990).max(2100),
    founder: text("Mike Parsons"),
    board: text("Upper Grand District School Board"),
    alumni: text("770+"),
    totalRaised: dollars,
    lastYear: z.strictObject({
      name: text("Evolve"),
      date: isoDate,
      venue: text("River Run Centre"),
      raised: dollars,
    }),
  }),
  // "Past galas" page: one row per earlier gala, each class's one word. Figures only as reported.
  galas: z.strictObject({
    visible: flag,
    needsReview,
    items: z.array(
      z.strictObject({
        year: z.number(e("must be a year, like 2026")).int().min(2012).max(2100),
        word: text("Evolve").min(1, "can't be empty"),
        when: text("January 17, 2026").min(1, "can't be empty"),
        where: text("River Run Centre").min(1, "can't be empty"),
        // null = no total was published
        raised: dollars.nullable(),
        approx: flag.default(false),
        format: text("Streamed online").optional(),
        causes: z.array(text("Guelph Wish Fund").min(1)),
        sources: z.array(text("Wellington Advertiser").min(1)).default([]),
      }),
    ),
  }),
  faq: z.array(
    z.strictObject({
      q: text("Who runs the gala?").min(1, "can't be empty"),
      a: text("The Grade 12 class plans and runs it.").min(1, "can't be empty"),
      link: z.strictObject({ href: text("/sponsors/").min(1), label: text("See the sponsor tiers").min(1) }).optional(),
    }),
  ),
  footer: z.strictObject({
    instagram: webUrl,
    instagramHandle: text("@beyond.borders"),
  }),
});

export type SiteContent = z.infer<typeof siteSchema>;

/** Checks that ids are unique and references point at something that exists. */
function crossChecks(c: SiteContent): string[] {
  const out: string[] = [];
  const dupes = (name: string, items: { id: string }[]) => {
    const seen = new Set<string>();
    items.forEach((it, i) => {
      if (seen.has(it.id)) out.push(`${name}[${i}].id: "${it.id}" is used twice; every id in ${name} must be different`);
      seen.add(it.id);
    });
  };
  dupes("causes", c.causes);
  dupes("sponsorship.tiers", c.sponsorship.tiers);
  dupes("sponsors", c.sponsors);
  dupes("pastSupporters", c.pastSupporters);
  dupes("entertainment.performers", c.entertainment.performers);
  dupes("team.members", c.team.members);
  dupes("gallery", c.gallery);
  dupes("sponsorship.perks", c.sponsorship.perks);
  const perkIds = new Set(c.sponsorship.perks.map((p) => p.id));
  c.sponsorship.tiers.forEach((t, i) =>
    t.perks.forEach((p, j) => {
      if (!perkIds.has(p)) out.push(`sponsorship.tiers[${i}].perks[${j}]: "${p}" isn't in sponsorship.perks; add it there first or check the spelling`);
    }),
  );
  c.sponsorship.perks.forEach((p, i) =>
    (p.replaces || []).forEach((r) => {
      if (!perkIds.has(r)) out.push(`sponsorship.perks[${i}].replaces: "${r}" isn't a perk id`);
    }),
  );
  // tiers stack: each tier includes every perk of the tier below (or a bigger version that replaces it)
  const perkById = new Map(c.sponsorship.perks.map((p) => [p.id, p]));
  const ladder = [...c.sponsorship.tiers].sort((x, y) => x.amount - y.amount);
  ladder.forEach((t, k) => {
    if (k === 0) return;
    const below = ladder[k - 1];
    const covered = new Set(t.perks.flatMap((p) => [p, ...(perkById.get(p)?.replaces ?? [])]));
    const missing = below.perks.filter((p) => !covered.has(p));
    if (missing.length)
      out.push(`sponsorship.tiers "${t.id}": every tier includes everything in the tier below, but it is missing ${missing.map((m) => `"${m}"`).join(", ")} from "${below.id}"`);
  });
  const tierIds = new Set(c.sponsorship.tiers.map((t) => t.id));
  c.sponsors.forEach((s, i) => {
    if (!tierIds.has(s.tierId))
      out.push(`sponsors[${i}].tierId: "${s.tierId}" isn't a tier; use one of ${[...tierIds].map((t) => `"${t}"`).join(", ")}`);
  });
  const years = new Set<number>();
  c.galas.items.forEach((g, i) => {
    if (years.has(g.year)) out.push(`galas.items[${i}].year: ${g.year} is listed twice`);
    years.add(g.year);
    if (g.raised === null && g.approx) out.push(`galas.items[${i}].approx: there's no total to be approximate; set approx to false or add the total`);
  });
  if (c.event.endTime && !c.event.startTime) out.push("event.endTime: set event.startTime too, or set both to null");
  return out;
}

function where(path: PropertyKey[]): string {
  return path.reduce<string>((acc, p) => (typeof p === "number" ? `${acc}[${p}]` : acc ? `${acc}.${String(p)}` : String(p)), "") || "(the whole file)";
}

/** Plain-English list of every problem in the content, or [] when it is valid. */
export function explain(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const at = where(issue.path);
    if (issue.code === "unrecognized_keys") {
      const keys = issue.keys.map((k) => `"${k}"`).join(", ");
      return `${at}: ${keys} isn't a field the site knows. Check the spelling against CONTENT-GUIDE.md.`;
    }
    return `${at}: ${issue.message}`;
  });
}

export type ParseResult = { ok: true; content: SiteContent } | { ok: false; problems: string[] };

export function parseContent(raw: unknown): ParseResult {
  const result = siteSchema.safeParse(raw);
  if (!result.success) return { ok: false, problems: explain(result.error) };
  const problems = crossChecks(result.data);
  if (problems.length) return { ok: false, problems };
  return { ok: true, content: result.data };
}

export function formatProblems(problems: string[]): string {
  return [
    "content/site.json has a problem, so the site was not rebuilt. The live site still shows the last good version.",
    "",
    ...problems.map((p) => `  - ${p}`),
    "",
    "Fix the field named above in content/site.json and commit again. CONTENT-GUIDE.md has an example of every field.",
  ].join("\n");
}
