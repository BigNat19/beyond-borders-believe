// The one door to the site's content. Every component reads through getContent(); when the
// admin site replaces content/site.json with a database, only this file changes.
import raw from "@/content/site.json";
import { formatProblems, parseContent, type SiteContent } from "./content-schema";

export type { SiteContent } from "./content-schema";

let cached: SiteContent | null = null;

export function getContent(): SiteContent {
  if (cached) return cached;
  const result = parseContent(raw);
  if (!result.ok) throw new Error(formatProblems(result.problems));
  cached = result.content;
  return cached;
}

// ---------------------------------------------------------------- formatting

const cad = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 });

/** Whole dollars as Canadian currency: 300000 -> "$300,000". */
export function money(n: number): string {
  return cad.format(n);
}

/** "2027-01-16" -> "Saturday, January 16, 2027" (read as a calendar date, never shifted by time zone). */
export function longDate(iso: string): string {
  const d = new Date(iso + "T12:00:00Z");
  return d.toLocaleDateString("en-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

/** "2026-12-01" -> "December 1, 2026". */
export function shortDate(iso: string): string {
  const d = new Date(iso + "T12:00:00Z");
  return d.toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

/** "18:30" -> "6:30 p.m." (Canadian style). */
export function clock(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const suffix = h < 12 ? "a.m." : "p.m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** The time line, or null when no time is confirmed yet (callers show "Announced soon"). */
export function timeLine(c: SiteContent): string | null {
  const { startTime, endTime } = c.event;
  if (!startTime) return null;
  return endTime ? `${clock(startTime)} to ${clock(endTime)}` : `From ${clock(startTime)}`;
}

// ---------------------------------------------------------------- derived state

/** "519-731-5239" -> "(519) 731-5239" for display; other numbers are shown as written. */
export function phoneText(phone: string): string {
  const d = phone.replace(/\D/g, "");
  const n = d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
  return n.length === 10 ? `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}` : phone.trim();
}

/** Spelled-out count for headings and sentences ("four causes"). */
export function countWord(n: number): string {
  return ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ?? String(n);
}

/** "519-731-5239" -> "tel:+15197315239" (a 10-digit number is read as North American). */
export function telHref(phone: string): string {
  const digits = phone.replace(/[^0-9+]/g, "");
  return `tel:${digits.startsWith("+") ? digits : digits.length === 10 ? "+1" + digits : digits}`;
}

/** Where every "Become a sponsor" button goes: the sponsor form on /sponsors. */
export function sponsorHref(_c?: SiteContent): { href: string; external: boolean } {
  return { href: "/sponsors/#sponsor-form", external: false };
}

/** Where the sponsor form posts: Forminit when formId is set, otherwise FormSubmit (relays it to
 *  formEmail), or null when neither is set. */
export function formEndpoint(c: SiteContent): string | null {
  const id = c.sponsorship.formId.trim();
  if (id) return `https://forminit.com/f/${encodeURIComponent(id)}`;
  const to = c.sponsorship.formEmail.trim();
  return to ? `https://formsubmit.co/ajax/${encodeURIComponent(to)}` : null;
}

export type Perk = SiteContent["sponsorship"]["perks"][number];
export type Tier = SiteContent["sponsorship"]["tiers"][number];

/** A tier's perks as objects, in the order the tier lists them. */
export function perksOf(c: SiteContent, tier: Tier): Perk[] {
  const byId = new Map(c.sponsorship.perks.map((p) => [p.id, p]));
  return tier.perks.map((id) => byId.get(id)).filter((p): p is Perk => Boolean(p));
}

export function progress(c: SiteContent) {
  const { raised, goal } = c.fundraising;
  const ratio = Math.min(1, Math.max(0, raised / goal));
  return { raised, goal, ratio, percent: Math.round(ratio * 100), started: raised > 0 };
}

/** The gold pill at the right of the nav. */
export function pillLabel(c: SiteContent): string {
  const { raised, goal } = c.fundraising;
  if (c.event.isComplete) return `${money(raised)} raised`;
  return raised > 0 ? `${money(raised)} raised` : `Goal ${money(goal)}`;
}

/** Causes whose description has been approved; the others show name and link only. */
export function causeDescription(cause: SiteContent["causes"][number]): string | null {
  return !cause.needsReview && cause.description.trim() ? cause.description.trim() : null;
}

export type NavItem = { href: string; label: string };

/** Nav, footer and sitemap share this list, so a hidden page vanishes from all three at once. */
export function navItems(c: SiteContent): NavItem[] {
  const items: (NavItem | false)[] = [
    { href: "/info/", label: "Info" },
    { href: "/causes/", label: "Causes" },
    { href: "/sponsors/", label: "Sponsors" },
    c.entertainment.visible && { href: "/entertainment/", label: "Entertainment" },
    c.team.visible && { href: "/team/", label: "Our Team" },
    c.galas.visible && { href: "/galas/", label: "Past galas" },
  ];
  return items.filter((i): i is NavItem => Boolean(i));
}
