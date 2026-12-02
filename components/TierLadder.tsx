import { getContent, money, perksOf } from "@/lib/content";
import { SpotlightCard } from "./SpotlightCard";
import { ArrowRight, Tick } from "./icons";

/** The four sponsor tiers as a ladder: columns widen, the amount grows and the glow strengthens
 *  from Bronze up to Spotlight. With `linked`, each card leads to its tier on /sponsors. */
export function TierLadder({ linked = false, headingLevel = 3 }: { linked?: boolean; headingLevel?: 2 | 3 }) {
  const c = getContent();
  const { sponsorship } = c;
  const tiers = [...sponsorship.tiers].sort((a, b) => a.amount - b.amount);
  const H = headingLevel === 2 ? "h2" : "h3";
  const steps = tiers.length - 1 || 1;

  return (
    <div className="tiers">
      {tiers.map((tier, i) => {
        const step = Math.round((i / steps) * 3);
        const body = (
          <div className="tier" data-step={step} id={linked ? undefined : `tier-${tier.id}`}>
            <H className="tier__name">{tier.name}</H>
            <p className="tier__amount money">
              {money(tier.amount)}
              {tier.orMore && <span className="tier__more">or more</span>}
            </p>
            <ul className="tier__list">
              {perksOf(c, tier).map((p) => (
                <li key={p.id}>
                  <Tick />
                  <span>{p.label}</span>
                </li>
              ))}
            </ul>
            {linked && (
              <span className="tier__go">
                See the {tier.name} tier
                <ArrowRight />
              </span>
            )}
          </div>
        );
        return (
          <SpotlightCard
            key={tier.id}
            step={step}
            href={linked ? `/sponsors/#sponsors-${tier.id}` : undefined}
          >
            {body}
          </SpotlightCard>
        );
      })}
    </div>
  );
}
