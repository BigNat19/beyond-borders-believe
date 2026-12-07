import type { Metadata } from "next";
import Link from "next/link";
import { SponsorButton } from "@/components/SponsorButton";
import { getContent, longDate, money } from "@/lib/content";

export const metadata: Metadata = {
  title: "Past galas",
  description: "Every Beyond Borders class picks one word and builds a charity gala around it. Every word on record since 2017, what each gala raised and who it raised it for, with answers to common questions.",
};

// "One class, one word": each earlier gala as its word, set large, with what it raised shown on
// the row (no tapping needed). A gold line under each word is drawn to scale against this year's
// goal, so the longest line on the page is the one Believe is trying to reach. Totals appear only
// where one was published; "about" figures say so. Content: galas and faq in content/site.json.
export default function Galas() {
  const c = getContent();
  const { event, fundraising, program, galas, faq } = c;
  const items = [...galas.items].sort((a, b) => b.year - a.year);
  const scale = Math.max(fundraising.goal, ...items.map((g) => g.raised ?? 0));
  const pct = (n: number) => `${Math.max(1.5, (n / scale) * 100).toFixed(2)}%`;
  const year = Number(event.date.slice(0, 4));
  const earliest = items.length ? Math.min(...items.map((g) => g.year)) : year;

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <section className="wrap page-head" aria-labelledby="galas-title">
        <h1 id="galas-title">One class, one word</h1>
        <p className="lead">
          Every Beyond Borders class picks one word and builds a charity gala around it. These are the words we could find, what each gala raised,
          and who it raised it for. Together, Beyond Borders students have raised <span className="money">{money(program.totalRaised)}</span> since{" "}
          {program.founded}.
        </p>
      </section>

      <section className="section words" style={{ paddingTop: 0, borderTop: 0 }} aria-label="Every gala, newest first">
        <ol className="wrap words__list">
          {/* this year: the open row */}
          <li className="word word--now">
            <div className="word__top">
              <p className="word__year">{year}</p>
              <h2 className="word__word">{event.word}</h2>
              <p className="word__money">
                {fundraising.raised > 0 ? (
                  <>
                    <span className="money">{money(fundraising.raised)}</span> raised so far
                  </>
                ) : (
                  <>
                    Goal <span className="money">{money(fundraising.goal)}</span>
                  </>
                )}
              </p>
            </div>
            <div className="word__line word__line--goal" aria-hidden="true">
              <span style={{ width: fundraising.raised > 0 ? pct(fundraising.raised) : "0%" }} />
            </div>
            <p className="word__meta">
              {longDate(event.date)} · {event.venue}
            </p>
            <p className="word__causes">For {c.causes.map((x) => x.name).join(", ")}.</p>
            <div className="word__cta">
              <SponsorButton />
            </div>
          </li>

          {items.map((g) => (
            <li key={g.year} className={`word${g.raised === null ? " word--unknown" : ""}`}>
              <div className="word__top">
                <p className="word__year">{g.year}</p>
                <h2 className="word__word">{g.word}</h2>
                <p className="word__money">
                  {g.raised === null ? (
                    "Total not published"
                  ) : (
                    <>
                      {g.approx && "About "}
                      <span className="money">{money(g.raised)}</span>
                    </>
                  )}
                </p>
              </div>
              <div className="word__line" aria-hidden="true">
                {g.raised !== null && <span style={{ width: pct(g.raised) }} />}
              </div>
              <p className="word__meta">
                {g.when} · {g.where}
                {g.format && <> · {g.format}</>}
              </p>
              {g.causes.length > 0 && <p className="word__causes">For {g.causes.join(", ")}.</p>}
              {g.sources.length > 0 && <p className="word__source">As reported by {g.sources.join(" and ")}.</p>}
            </li>
          ))}

          {earliest > program.founded + 1 && (
            <li className="word word--gap">
              <p className="word__year">
                {program.founded + 1} to {earliest - 1}
              </p>
              <p className="word__gapnote">
                We couldn&apos;t find a record of these galas. If you were in one of those classes, we&apos;d love to add your word:{" "}
                {c.sponsorship.contactEmail ? (
                  <a className="link" href={`mailto:${c.sponsorship.contactEmail}?subject=${encodeURIComponent("A Beyond Borders gala word")}`}>
                    tell us
                  </a>
                ) : (
                  "tell us"
                )}
                .
              </p>
            </li>
          )}
        </ol>
        <p className="wrap words__key">
          Each gold line is drawn to scale against this year&apos;s goal of <span className="money">{money(fundraising.goal)}</span>, the longest
          line on the page.
        </p>
      </section>

      {faq.length > 0 && (
        <section className="section" aria-labelledby="faq-title">
          <div className="wrap faq">
            <div className="section__head">
              <h2 id="faq-title">Questions</h2>
            </div>
            <div className="faq__list">
              {faq.map((f, i) => (
                <details key={i} className="faq__item">
                  <summary>
                    <span>{f.q}</span>
                    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                      <path d="M4 6l4 4 4-4" />
                    </svg>
                  </summary>
                  <div className="faq__answer">
                    <p>{f.a}</p>
                    {f.link && (
                      <p>
                        <Link className="link" href={f.link.href}>
                          {f.link.label}
                        </Link>
                      </p>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
        </section>
      )}
    </>
  );
}
