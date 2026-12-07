import type { Metadata } from "next";
import { getContent, longDate, timeLine } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/info/" },
  title: "Event Info",
  description: "Date, time, venue and directions for the Beyond Borders Believe charity gala at the River Run Centre in Guelph.",
};

export default function Info() {
  const c = getContent();
  const { event } = c;
  const times = timeLine(c);
  return (
    <>
      <section className="wrap page-head" aria-labelledby="info-title">
        <h1 id="info-title">Event Info</h1>
        <p className="lead">
          {event.fullTitle} will be held on <time dateTime={event.date}>{longDate(event.date)}</time> will take place at the {event.venue} in Downtown Guelph.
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
              <dd>{times ?? "Announced soon"}</dd>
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
                    Full program coming soon.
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
