import type { Metadata } from "next";
import Link from "next/link";
import { CauseList } from "@/components/CauseList";
import { HeroImage } from "@/components/HeroImage";
import { LogoPair } from "@/components/LogoPair";
import { Moments } from "@/components/Moments";
import { SemesterGallery } from "@/components/SemesterGallery";
import { ProgressBar } from "@/components/ProgressBar";
import { SponsorButton } from "@/components/SponsorButton";
import { TierLadder } from "@/components/TierLadder";
import { DonateBox } from "@/components/DonateBox";
import { absolute } from "@/lib/asset";
import { countWord, getContent, longDate, money, phoneText, timeLine, telHref } from "@/lib/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Search-engine data for the home page: the site's name (with the names people search for),
 *  the organizing program and the event itself (date, times, venue address). Built from
 *  content/site.json so it stays in step with the page. Guelph is on Eastern time (UTC-5 in January). */
function searchData(c: ReturnType<typeof getContent>) {
  const at = (t: string | null) => (t ? `${c.event.date}T${t}:00-05:00` : c.event.date);
  const [street, city, provPostal] = c.event.venueArea.split(",").map((s) => s.trim());
  const [region, ...postal] = (provPostal ?? "").split(" ");
  const org = {
    "@type": "Organization",
    "@id": absolute("/#org"),
    name: "Beyond Borders Leadership Program",
    alternateName: ["Beyond Borders", c.event.name],
    url: absolute("/"),
    logo: absolute("/brand/believe-badge-512.png"),
    sameAs: [c.footer.instagram],
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": absolute("/#website"),
        name: c.event.name,
        alternateName: [c.event.fullTitle, "Beyond Borders Charity Gala", "Beyond Borders Believe Gala"],
        url: absolute("/"),
        publisher: { "@id": absolute("/#org") },
      },
      org,
      {
        "@type": "Event",
        name: c.event.fullTitle,
        description: c.hero.subline,
        startDate: at(c.event.startTime),
        ...(c.event.endTime ? { endDate: at(c.event.endTime) } : {}),
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        image: [absolute("/og.jpg")],
        url: absolute("/"),
        location: {
          "@type": "Place",
          name: c.event.venue,
          address: {
            "@type": "PostalAddress",
            streetAddress: street,
            addressLocality: city,
            addressRegion: region,
            postalCode: postal.join(" "),
            addressCountry: "CA",
          },
        },
        organizer: { "@id": absolute("/#org") },
      },
    ],
  };
}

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(searchData(c)).replace(/</g, "\\u003c") }} />
      {/* ------------------------------------------------------------ hero */}
      <section className="hero" data-enter aria-labelledby="hero-title">
        <HeroImage />
        <div className="wrap hero__inner">
        <div className="hero__copy">
          <div className="hero__logos" data-rise style={{ ["--d" as string]: "0ms" }}>
            <LogoPair size={92} lazy />
          </div>
          <h1 id="hero-title" className="hero__title" data-rise style={{ ["--d" as string]: "40ms" }}>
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
            <time dateTime={event.date} className="nowrap">{date}</time>
            <span className="hero__when-dot" aria-hidden="true" />
            <span className="nowrap">{event.venue}</span>
          </p>
          <div data-rise style={{ ["--d" as string]: "170ms" }}>
            <ProgressBar animate />
          </div>
          <div className="btn-row btn-row--stack" data-rise style={{ ["--d" as string]: "245ms" }}>
            <SponsorButton href="/sponsors/" />
            <Link className="btn btn--secondary" href="/causes/">
              See the Causes
            </Link>
          </div>
        </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ causes */}
      <section className="section section--screen" id="causes" aria-labelledby="causes-title">
        <div className="wrap">
          <div className="section__head">
            <h2 id="causes-title">
              {countWord(c.causes.length).replace(/^./, (x) => x.toUpperCase())} Local Causes
            </h2>
            <p className="lead">
              Funds raised at the gala will support {countWord(c.causes.length)} local organizations serving children, youth, education and sport.
            </p>
          </div>
          <CauseList headingLevel={3} />
        </div>
      </section>

      {/* ------------------------------------------------------------ the night */}
      <section className="section section--deep section--screen" id="night" aria-labelledby="night-title">
        <div className="wrap">
          <h2 id="night-title" className="night__date">
            <time dateTime={event.date}>
              {weekday}, <span>{rest.join(", ")}</span>
            </time>
          </h2>
          <p className="lead" style={{ marginTop: "var(--s-5)" }}>
            The gala will be held at the {event.venue} in Downtown Guelph.
          </p>
          <dl className="facts">
            <div>
              <dt>Where</dt>
              <dd>{event.venue}</dd>
              <dd className="muted">{event.venueArea}</dd>
              {event.directionsUrl && (
                <dd>
                  <a className="link link--tap" href={event.directionsUrl} rel="noopener">
                    Get directions
                  </a>
                </dd>
              )}
            </div>
            <div>
              <dt>Time</dt>
              <dd>{times ?? "Announced soon"}</dd>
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
                <dd className="muted">Full program coming soon.</dd>
              )}
              <dd>
                <Link className="link link--tap" href="/info/">
                  See event info
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ sponsor tiers */}
      <section className="section section--screen" id="sponsor" aria-labelledby="tiers-title">
        <div className="wrap">
          <div className="section__head">
            <h2 id="tiers-title">Ways to sponsor the gala</h2>
            <p className="lead">
              Four ways for businesses to give back. Sponsorship begins at <span className="money">{money(lowest)}</span> and extends to{" "}
              <span className="money">{money(top.amount)}</span>
              {top.orMore ? " or more" : ""}, and every level includes a tax receipt.
            </p>
          </div>
          <TierLadder linked />
          <div className="btn-row btn-row--stack" style={{ marginTop: "var(--s-6)" }}>
            <SponsorButton />
            {!c.sponsorship.contactEmail.trim() && <p className="btn-row__note">Sponsorship contact details are coming soon.</p>}
            {c.sponsorship.contactPhone.trim() && (
              <p className="btn-row__note">
                Or call the director at{" "}
                <a className="link" href={telHref(c.sponsorship.contactPhone)}>
                  {phoneText(c.sponsorship.contactPhone)}
                </a>
                .
              </p>
            )}
          </div>
          <DonateBox compact />
        </div>
      </section>

      {/* ------------------------------------------------------------ who's behind it (dealt moment: word-highlight) */}
      <section className="section section--deep section--screen statement" id="program" data-moment="word-highlight" data-moment-opts='{"from":0.95,"to":0.6}' aria-labelledby="program-title">
        <div className="wrap">
          <h2 id="program-title" className="section__head" style={{ fontSize: "var(--t-h3)", marginBottom: "var(--s-6)" }}>
            Who&apos;s behind the gala
          </h2>
          <p className="mo-wh__text" role="group">
            Since {program.founded}, {program.alumni} Grade 12 students have completed Beyond Borders, collectively raising{" "}
            <strong className="money">{money(program.totalRaised)}</strong> for the Guelph community.
          </p>
          <div className="statement__more">
            <p>
              <strong>Beyond Borders</strong> is a one-semester experiential-learning program in the {program.board}, founded by teacher{" "}
              {program.founder}. Each class produces a charity gala as the culminating project of its semester.
            </p>
            <p>
              <strong>
                Last year, {program.lastYear.name} raised <span className="money">{money(program.lastYear.raised)}</span>
              </strong>{" "}
              at the {program.lastYear.venue}. This year&apos;s goal is <span className="money">{money(c.fundraising.goal)}</span>.{" "}
              <Link className="link" href="/galas/">
                See every gala&apos;s total
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ this semester so far (photo carousel) */}
      <SemesterGallery />
      <Moments />

    </>
  );
}

