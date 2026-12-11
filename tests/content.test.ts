// Unit tests for the content contract: the things a team member can get wrong on github.com
// must fail with a message naming the field, and the derived labels must follow the content.
// Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseContent, type SiteContent } from "../lib/content-schema";

const good = JSON.parse(readFileSync(new URL("../content/site.json", import.meta.url), "utf8"));
const clone = (): any => structuredClone(good);
const problems = (raw: unknown) => {
  const r = parseContent(raw);
  return r.ok ? [] : r.problems;
};

test("the shipped site.json is valid", () => {
  assert.deepEqual(problems(good), []);
});

test("a misspelled field fails and names it", () => {
  const c = clone();
  c.fundraising.raisd = c.fundraising.raised;
  delete c.fundraising.raised;
  const p = problems(c);
  assert.ok(p.some((m) => m.startsWith("fundraising.raised:") && m.includes("missing")), p.join("\n"));
  assert.ok(p.some((m) => m.includes('"raisd" isn\'t a field')), p.join("\n"));
});

test("money written as text fails with a plain hint", () => {
  const c = clone();
  c.fundraising.goal = "$300,000";
  assert.match(problems(c).join("\n"), /fundraising\.goal: must be a number of whole dollars/);
});

test("cents are rejected (money is whole dollars)", () => {
  const c = clone();
  c.fundraising.raised = 10.5;
  assert.match(problems(c).join("\n"), /fundraising\.raised: must be whole dollars/);
});

test("a bad date and a bad time fail", () => {
  const c = clone();
  c.event.date = "Jan 16 2027";
  c.event.startTime = "6pm";
  const p = problems(c).join("\n");
  assert.match(p, /event\.date: must be a date written YEAR-MONTH-DAY/);
  assert.match(p, /event\.startTime: must be a 24-hour time/);
});

test("a sponsor pointing at a missing tier fails", () => {
  const c = clone();
  c.sponsors = [{ id: "acme", name: "Acme", tierId: "platinum" }];
  assert.match(problems(c).join("\n"), /sponsors\[0\]\.tierId: "platinum" isn't a tier/);
});

test("duplicate ids fail", () => {
  const c = clone();
  c.causes[1].id = c.causes[0].id;
  assert.match(problems(c).join("\n"), /causes\[1\]\.id: .* is used twice/);
});

test("an invalid email fails; empty is allowed", () => {
  const c = clone();
  c.sponsorship.contactEmail = "sponsors at school";
  assert.match(problems(c).join("\n"), /sponsorship\.contactEmail: must be a full email address/);
  c.sponsorship.contactEmail = "";
  assert.deepEqual(problems(c), []);
});

test("the sales phone is checked and becomes a tel: link", () => {
  const c = clone();
  c.sponsorship.contactPhone = "call us";
  assert.match(problems(c).join("\n"), /sponsorship\.contactPhone: must be a phone number/);
  assert.equal(telHref("519-731-5239"), "tel:+15197315239");
});

test("flags must be booleans, not strings", () => {
  const c = clone();
  c.team.visible = "true";
  assert.match(problems(c).join("\n"), /team\.visible: must be true or false/);
});

// ------------------------------------------------------------ derived state (lib/content.ts)
// lib/content.ts imports site.json through the @/ alias, so these helpers are checked here
// against copies of the parsed content rather than through getContent().
import { money, pillLabel, progress, sponsorHref, causeDescription, navItems, timeLine, telHref, formEndpoint } from "../lib/content";

const parsed = (c: any): SiteContent => {
  const r = parseContent(c);
  if (!r.ok) throw new Error(r.problems.join("\n"));
  return r.content;
};

test("money is Canadian dollars with no cents", () => {
  assert.equal(money(300000), "$300,000");
  assert.equal(money(1199052), "$1,199,052");
});

test("the nav pill reads Goal at $0 and $X raised after", () => {
  const c = clone();
  c.fundraising.raised = 0;
  assert.equal(pillLabel(parsed(c)), "Goal $300,000");
  c.fundraising.raised = 150000;
  assert.equal(pillLabel(parsed(c)), "$150,000 raised");
  assert.equal(progress(parsed(c)).percent, 50);
});

test("Become a sponsor goes to the sponsor form", () => {
  assert.deepEqual(sponsorHref(parsed(clone())), { href: "/sponsors/#sponsor-form", external: false });
});

test("the form posts to FormSubmit for formEmail", () => {
  const c = clone();
  c.sponsorship.formEmail = "sales@example.ca";
  c.sponsorship.formId = "";
  assert.equal(formEndpoint(parsed(c)), "https://formsubmit.co/ajax/sales%40example.ca");
  c.sponsorship.formEmail = "";
  assert.equal(formEndpoint(parsed(c)), null);
});

test("the form posts to Forminit when formId is set", () => {
  const c = clone();
  c.sponsorship.formEmail = "sales@example.ca";
  c.sponsorship.formId = "abc123xyz";
  assert.equal(formEndpoint(parsed(c)), "https://forminit.com/f/abc123xyz");
});

test("a tier pointing at a perk that doesn't exist fails", () => {
  const c = clone();
  c.sponsorship.tiers[0].perks.push("free-car");
  assert.match(problems(c).join("\n"), /sponsorship\.tiers\[0\]\.perks\[3\]: "free-car" isn't in sponsorship\.perks/);
});

test("a tier missing a perk from the tier below fails", () => {
  const c = clone();
  const gold = c.sponsorship.tiers.find((x: { id: string }) => x.id === "gold");
  gold.perks = gold.perks.filter((p: string) => p !== "slideshow");
  assert.match(problems(c).join("\n"), /tiers "gold": every tier includes everything in the tier below, but it is missing "slideshow" from "silver"/);
});

test("a perk on an unknown map spot fails", () => {
  const c = clone();
  c.sponsorship.perks[0].spot = "roof";
  assert.match(problems(c).join("\n"), /sponsorship\.perks\[0\]\.spot: must be one of the map spots/);
});

test("a cause description shows only once approved", () => {
  const c = parsed(clone());
  const nash = { ...c.causes.find((x) => x.id === "nash-dunlop")!, needsReview: true };
  assert.equal(causeDescription(nash), null);
  assert.ok(causeDescription({ ...nash, needsReview: false }));
});

test("hidden pages are left out of the nav", () => {
  const c = clone();
  c.team.visible = false;
  c.entertainment.visible = false;
  assert.ok(!navItems(parsed(c)).some((i) => i.href === "/team/" || i.href === "/entertainment/"));
  c.team.visible = true;
  c.entertainment.visible = true;
  const hrefs = navItems(parsed(c)).map((i) => i.href);
  assert.ok(hrefs.includes("/team/") && hrefs.includes("/entertainment/"));
});

test("a missing time reads as null (shown as 'Announced soon')", () => {
  const c = clone();
  c.event.startTime = null;
  c.event.endTime = null;
  assert.equal(timeLine(parsed(c)), null);
  c.event.startTime = "18:00";
  c.event.endTime = "22:30";
  assert.equal(timeLine(parsed(c)), "6 p.m. to 10:30 p.m.");
});

test("the sponsor's box must be one of the 12 Main Stage boxes", () => {
  const c = clone();
  c.sponsorship.boxes = ["orchestra-left-a"];
  assert.deepEqual(problems(c), []);
  c.sponsorship.boxes = ["box 5"];
  assert.match(problems(c).join("\n"), /sponsorship\.boxes\[0\]: must be one of the Main Stage boxes/);
});

test("past galas: a year can't be listed twice, and a missing total can't be 'about'", () => {
  const c = clone();
  c.galas.items[1].year = c.galas.items[0].year;
  assert.match(problems(c).join("\n"), /galas\.items\[1\]\.year: \d+ is listed twice/);
  const d = clone();
  d.galas.items[0].raised = null;
  d.galas.items[0].approx = true;
  assert.match(problems(d).join("\n"), /there's no total to be approximate/);
});

test("the money raised updater reads the amounts people type", async () => {
  // @ts-expect-error plain .mjs script with no type declarations
  const { parseAmount } = await import("../scripts/set-raised.mjs");
  assert.equal(parseAmount("30000"), 30000);
  assert.equal(parseAmount("$30,000"), 30000);
  assert.equal(parseAmount(" 26.5k "), 26500);
  assert.equal(parseAmount("48,816"), 48816);
  assert.equal(parseAmount("0"), 0);
  assert.equal(parseAmount("abc"), null);
  assert.equal(parseAmount("-5"), null);
  assert.equal(parseAmount(""), null);
  assert.equal(parseAmount("99999999"), null);
});
