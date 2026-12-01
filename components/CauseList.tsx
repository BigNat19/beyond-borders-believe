import { causeDescription, getContent } from "@/lib/content";
import { ArrowOut } from "./icons";

/** The causes as a type-led list: each name set large with its own link. A description shows
 *  only once its needsReview is false; until then the cause shows its name and link only. */
export function CauseList({ headingLevel }: { headingLevel?: 2 | 3 }) {
  const { causes } = getContent();
  const H = headingLevel === 2 ? "h2" : headingLevel === 3 ? "h3" : "p";
  return (
    <ul className="causes">
      {causes.map((cause) => {
        const desc = causeDescription(cause);
        const inner = (
          <>
            <H className="cause__name">{cause.name}</H>
            {cause.url && (
              <span className="cause__go">
                Visit their site
                <ArrowOut />
              </span>
            )}
            {desc && <p className="cause__desc">{desc}</p>}
          </>
        );
        return (
          <li key={cause.id} id={cause.id} className={cause.url ? "cause" : "cause cause--plain"}>
            {cause.url ? (
              <a className="cause__link" href={cause.url} rel="noopener" aria-label={`${cause.name} (opens their website)`}>
                {inner}
              </a>
            ) : (
              <div className="cause__link">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
