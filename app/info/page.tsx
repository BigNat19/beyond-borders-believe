import type { Metadata } from "next";
import { getContent, longDate, timeLine } from "@/lib/content";

export const metadata: Metadata = {
  title: "Event info",
  description: "Date, time, venue and directions for the Beyond Borders Believe charity gala at the River Run Centre in Guelph.",
};

export default function Info() {
  const c = getContent();
  const { event } = c;
  const times = timeLine(c);
  return (
    <>
      <section className="wrap page-head" aria-labelledby="info-title">
        <h1 id="info-title">Event info</h1>
        <p className="lead">
          {event.fullTitle} takes place on <time dateTime={event.date}>{longDate(event.date)}</time> at the {event.venue} in downtown Guelph.
        </p>
      </section>
      <section className="section" style={{ paddingTop: 0, borderTop: 0 }} aria-label="Details">
        <div className="wrap">
          <dl className="rows">
            <div className="row">
              <dt>Date</dt>
              <dd>
                <time dateTime={event.date}>{longDate(event.date)}</time>
              </dd>
            </div>
            <div className="row">
              <dt>Time</dt>
              <dd>{times ?? "Times announced soon"}</dd>
            </div>
            <div className="row">
              <dt>Venue</dt>
              <dd>
                {event.venue}
                <span className="sub">{event.venueArea}</span>
                {event.directionsUrl && (
                  <span className="sub">
                    <a className="link link--tap" href={event.directionsUrl} rel="noopener">
                      Get directions
                    </a>
                  </span>
                )}
              </dd>
            </div>
            <div className="row">
              <dt>The evening</dt>
              <dd>
                {event.programLines.length ? (
                  <ul>
                    {event.programLines.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                ) : (
                  <>
                    What the evening includes will be posted here once the program is confirmed.
                  </>
                )}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
