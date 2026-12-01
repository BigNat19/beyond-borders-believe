import Link from "next/link";
import { CauseList } from "@/components/CauseList";
import { HeroImage } from "@/components/HeroImage";
import { Moments } from "@/components/Moments";
import { ProgressBar } from "@/components/ProgressBar";
import { SponsorButton } from "@/components/SponsorButton";
import { TierLadder } from "@/components/TierLadder";
import { getContent, longDate, money, timeLine } from "@/lib/content";

export default function Home() {
  const c = getContent();
  const { event, program } = c;
  const date = longDate(event.date);
  const [weekday, ...rest] = date.split(", ");
  const times = timeLine(c);
  const lowest = Math.min(...c.sponsorship.tiers.map((t) => t.amount));
  const top = [...c.sponsorship.tiers].sort((a, b) => b.amount - a.amount)[0];
  const word = event.word;
  const prefix = event.name.endsWith(word) ? event.name.slice(0, -word.length).trim() : "";

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="hero" data-enter aria-labelledby="hero-title">
        <div className="hero__copy">
          <h1 id="hero-title" className="hero__title" data-rise style={{ ["--d" as string]: "0ms" }}>
            <span className="hero__name">
              {prefix && <>{prefix} </>}
              <span className="hero__name-word">{prefix ? word : event.name}</span>
            </span>
            <span className="hero__headline">{c.hero.headline}</span>
          </h1>
          <p className="hero__sub" data-rise style={{ ["--d" as string]: "50ms" }}>
            {c.hero.subline}
          </p>
          <p className="hero__when" data-rise style={{ ["--d" as string]: "110ms" }}>
            <time dateTime={event.date}>{date}</time>
            <span className="hero__when-dot" aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
          <div data-rise style={{ ["--d" as string]: "170ms" }}>
            <ProgressBar animate />
          </div>
          <div className="btn-row btn-row--stack" data-rise style={{ ["--d" as string]: "245ms" }}>
            <SponsorButton />
            <Link className="btn btn--secondary" href="/causes/">
              See the causes
            </Link>
          </div>
        </div>
        <HeroImage />
      </section>

      {/* ------------------------------------------------------------ causes */}
      <section className="section" id="causes" aria-labelledby="causes-title">
        <div className="wrap">
          <div className="section__head section__head--row">
            <div className="section__head" style={{ marginBottom: 0 }}>
              <h2 id="causes-title">Three Guelph causes</h2>
              <p className="lead">The money raised on the night goes to three local organizations working with children, youth and sport.</p>
            </div>
            <Link className="link" href="/causes/">
              About the causes
            </Link>
          </div>
          <CauseList />
        </div>
      </section>

      {/* ------------------------------------------------------------ the night */}
      <section className="section section--deep" id="night" aria-labelledby="night-title">
        <div className="wrap">
          <h2 id="night-title" className="night__date">
            {weekday}, <span>{rest.join(", ")}</span>
          </h2>
          <dl className="facts">
            <div>
              <dt>Where</dt>
              <dd>{event.venue}</dd>
              <dd className="muted">{event.venueArea}</dd>
              {event.directionsUrl && (
                <dd>
                  <a className="link" href={event.directionsUrl} rel="noopener">
                    Get directions
                  </a>
                </dd>
              )}
            </div>
            <div>
              <dt>When</dt>
              <dd>
                <time dateTime={event.date}>{date}</time>
              </dd>
              <dd className="muted">{times ?? "Times announced soon"}</dd>
            </div>
            <div>
              <dt>The evening</dt>
              {event.programLines.length ? (
                <dd>
                  <ul>
                    {event.programLines.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </dd>
              ) : (
                <dd className="muted">A night produced by Grade 12 students. The program will be posted once it is confirmed.</dd>
              )}
              <dd>
                <Link className="link" href="/info/">
                  See event info
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ sponsor tiers */}
      <section className="section" id="sponsor" aria-labelledby="tiers-title">
        <div className="wrap">
          <div className="section__head">
            <h2 id="tiers-title">Sponsorship tiers</h2>
            <p className="lead">
              Four ways for a Guelph business to back the night, from <span className="money">{money(lowest)}</span> to{" "}
              <span className="money">{money(top.amount)}</span>
              {top.orMore ? " or more" : ""}.
            </p>
          </div>
          <TierLadder linked />
          <div className="btn-row btn-row--stack" style={{ marginTop: "var(--s-7)" }}>
            <SponsorButton />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ who's behind it (dealt moment: word-highlight) */}
      <section className="section section--deep statement" id="program" data-moment="word-highlight" aria-labelledby="program-title">
        <div className="wrap">
          <h2 id="program-title" className="section__head" style={{ fontSize: "var(--t-h3)", marginBottom: "var(--s-6)" }}>
            Who&apos;s behind the gala
          </h2>
          <p className="mo-wh__text">
            Since {program.founded}, {program.alumni} Grade 12 students have come through Beyond Borders, and together they have raised{" "}
            <strong className="money">{money(program.totalRaised)}</strong> for the Guelph community.
          </p>
          <div className="statement__more">
            <p>
              <strong>Beyond Borders</strong> is a one-semester experiential-learning program at {program.school}, part of the {program.board},
              founded by teacher {program.founder}. Each class produces a charity gala as the capstone of its semester.
            </p>
            <p>
              <strong>
                Last year, {program.lastYear.name} raised <span className="money">{money(program.lastYear.raised)}</span>
              </strong>{" "}
              at the {program.lastYear.venue}. This year&apos;s goal is <span className="money">{money(c.fundraising.goal)}</span>.{" "}
              <Link className="link" href="/results/">
                See fundraising results
              </Link>
            </p>
          </div>
        </div>
      </section>
      <Moments />

      {/* ------------------------------------------------------------ closing band */}
      <section className="close" aria-labelledby="close-title">
        <div className="wrap close__inner">
          <h2 id="close-title">
            Put your business behind <span>{event.name}</span>.
          </h2>
          <p className="lead">
            Sponsorship starts at <span className="money">{money(lowest)}</span>. Every tier comes with recognition, from social media to the
            gala program.
          </p>
          <div className="btn-row btn-row--stack">
            <SponsorButton />
          </div>
        </div>
      </section>
    </>
  );
}

