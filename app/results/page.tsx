import type { Metadata } from "next";
import { ProgressBar } from "@/components/ProgressBar";
import { SponsorButton } from "@/components/SponsorButton";
import { getContent, longDate, money, shortDate } from "@/lib/content";

export const metadata: Metadata = {
  title: "Fundraising results",
  description: "Where fundraising for the Beyond Borders Believe charity gala stands, toward its goal, with last year's result for context.",
};

export default function Results() {
  const c = getContent();
  const { fundraising, program, event } = c;

  if (event.isComplete) {
    return (
      <>
        <section className="wrap page-head" aria-labelledby="results-title">
          <h1 id="results-title">The final total</h1>
          <p className="figure money" style={{ marginTop: "var(--s-6)" }}>
            {money(fundraising.raised)}
          </p>
          <p className="lead">
            Raised by {event.name} on <time dateTime={event.date}>{longDate(event.date)}</time> at the {event.venue}, for three Guelph causes.
            Thank you to every sponsor, guest and volunteer.
          </p>
        </section>
        <section className="section" aria-labelledby="context-title">
          <div className="wrap">
            <h2 id="context-title" className="section__head" style={{ fontSize: "var(--t-h3)" }}>
              Beyond Borders over the years
            </h2>
            <dl className="rows">
              <div className="row">
                <dt>Last year</dt>
                <dd>
                  {program.lastYear.name} raised <span className="money">{money(program.lastYear.raised)}</span>
                  <span className="sub">
                    <time dateTime={program.lastYear.date}>{shortDate(program.lastYear.date)}</time>, {program.lastYear.venue}
                  </span>
                </dd>
              </div>
              <div className="row">
                <dt>Since {program.founded}</dt>
                <dd>
                  <span className="money">{money(program.totalRaised)}</span> raised by the program before this year
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <section className="wrap page-head" aria-labelledby="results-title">
        <h1 id="results-title">Fundraising progress</h1>
        <p className="lead">
          {event.name} is raising money for three Guelph causes. The goal is <span className="money">{money(fundraising.goal)}</span>, and this
          page is updated as the total grows.
        </p>
      </section>
      <section className="section" style={{ paddingTop: 0, borderTop: 0 }} aria-label="Progress toward the goal">
        <div className="wrap">
          <ProgressBar large />
          <p className="muted" style={{ marginTop: "var(--s-5)" }}>
            Last updated <time dateTime={fundraising.updatedAt}>{shortDate(fundraising.updatedAt)}</time>.
          </p>
        </div>
      </section>
      <section className="section" aria-labelledby="context-title">
        <div className="wrap">
          <h2 id="context-title" className="section__head" style={{ fontSize: "var(--t-h2)" }}>
            Last year&apos;s result
          </h2>
          <dl className="rows">
            <div className="row">
              <dt>{program.lastYear.name}</dt>
              <dd>
                <span className="money">{money(program.lastYear.raised)}</span> raised
                <span className="sub">
                  <time dateTime={program.lastYear.date}>{longDate(program.lastYear.date)}</time>, {program.lastYear.venue}
                </span>
              </dd>
            </div>
            <div className="row">
              <dt>Since {program.founded}</dt>
              <dd>
                <span className="money">{money(program.totalRaised)}</span> raised by Beyond Borders students for the community
              </dd>
            </div>
          </dl>
          <div className="btn-row btn-row--stack" style={{ marginTop: "var(--s-7)" }}>
            <SponsorButton />
          </div>
        </div>
      </section>
    </>
  );
}
