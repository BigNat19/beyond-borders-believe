import { countWord, getContent, money } from "@/lib/content";
import { ArrowOut } from "./icons";

/** The spot for donations under the lowest sponsorship tier: a link to the school board's
 *  School Cash Online page (sponsorship.donateUrl). Hidden while donateUrl is "". */
export function DonateBox({ id, compact = false }: { id?: string; compact?: boolean }) {
  const c = getContent();
  const url = c.sponsorship.donateUrl.trim();
  if (!url) return null;
  const lowest = Math.min(...c.sponsorship.tiers.map((t) => t.amount));
  return (
    <div className={`spot donate${compact ? " donate--compact" : ""}`} id={id}>
      <div className="donate__text">
        <h3 className="donate__title">Donations under {money(lowest)}</h3>
        <p>
          Individuals and businesses can make a donation of less than {money(lowest)} online through School Cash Online, the Upper Grand
          District School Board&apos;s payment site. Every contribution supports this year&apos;s {countWord(c.causes.length)} causes.
        </p>
      </div>
      <a className="btn btn--outline donate__btn" href={url} target="_blank" rel="noopener">
        Donate online
        <ArrowOut />
      </a>
    </div>
  );
}
