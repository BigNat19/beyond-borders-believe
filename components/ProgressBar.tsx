import { getContent, money, progress } from "@/lib/content";

/** Progress toward the goal. At $0 it leads with the goal and shows the empty track as a
 *  starting line (gold dot at zero, quarter marks), never "$0 raised of". */
export function ProgressBar({ large = false, animate = false }: { large?: boolean; animate?: boolean }) {
  const c = getContent();
  const p = progress(c);
  const valueText = p.started
    ? `${money(p.raised)} raised toward the ${money(p.goal)} goal, ${p.percent}%`
    : `Fundraising toward the ${money(p.goal)} goal is about to begin`;

  return (
    <div className={large ? "progress progress--large" : "progress"}>
      <div className="progress__top">
        {p.started ? (
          <p className="progress__goal">
            <span className="money">{money(p.raised)}</span> raised
          </p>
        ) : (
          <p className="progress__goal">
            Our goal: <span className="money">{money(p.goal)}</span>
          </p>
        )}
        {p.started && (
          <p className="progress__pct num">
            {p.percent}% of {money(p.goal)}
          </p>
        )}
      </div>
      <div className="progress__bar">
      <span className="progress__zero" aria-hidden="true" />
      <div
        className="progress__track"
        role="progressbar"
        aria-label={`Fundraising toward ${money(p.goal)}`}
        aria-valuemin={0}
        aria-valuemax={p.goal}
        aria-valuenow={p.raised}
        aria-valuetext={valueText}
      >
        {[25, 50, 75].map((t) => (
          <i key={t} className="progress__tick" style={{ left: `${t}%` }} aria-hidden="true" />
        ))}
        <div className="progress__fill" style={{ ["--ratio" as string]: p.ratio }} {...(animate && p.started ? { "data-fill": "" } : {})} />
      </div>
      </div>
      <p className="progress__note">
        {p.started
          ? `Last year's gala, ${c.program.lastYear.name}, raised ${money(c.program.lastYear.raised)}.`
          : `Last year's gala, ${c.program.lastYear.name}, raised ${money(c.program.lastYear.raised)}. This year starts here.`}
      </p>
    </div>
  );
}
