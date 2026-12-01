import { causeDescription, getContent } from "@/lib/content";
import { ArrowOut } from "./icons";
import { SpotlightCard } from "./SpotlightCard";

/** The causes as boxes in the same family as the sponsor tiers (one even glow, no ladder).
 *  A description shows only once its needsReview is false; until then the box shows the
 *  cause's name, its web address and its link. */
export function CauseList({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const { causes } = getContent();
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className="cause-cards">
      {causes.map((cause) => {
        const desc = causeDescription(cause);
        const host = cause.url ? new URL(cause.url).hostname.replace(/^www\./, "") : "";
        const body = (
          <div className="cause-card">
            <H className="cause-card__name">{cause.name}</H>
            {desc ? <p className="cause-card__desc">{desc}</p> : host && <p className="cause-card__host">{host}</p>}
            {cause.url && (
              <span className="cause-card__go">
                Visit their site
                <ArrowOut />
              </span>
            )}
          </div>
        );
        return (
          <li key={cause.id} id={cause.id}>
            <SpotlightCard step={1} href={cause.url || undefined} external>
              {body}
            </SpotlightCard>
          </li>
        );
      })}
    </ul>
  );
}
