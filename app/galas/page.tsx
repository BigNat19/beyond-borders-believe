import type { Metadata } from "next";
import Link from "next/link";
import { ScrollTotals, type TotalStep } from "@/components/ScrollTotals";
import { getContent, longDate, money } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/galas/" },
  title: "Past galas",
  description: "Past Beyond Borders charity galas: every Beyond Borders class picks one word and builds a charity gala around it. Every word on record since 2017, what each gala raised and who it raised it for, with answers to common questions.",
};

// Totals by year as one gold bar that changes as you scroll, oldest gala first (this year's at the
// end), with the causes each year raised money for under the bar. Years with no published total (raised null)
// show "Total not published" as a step. Then the FAQ. Content: galas and faq in content/site.json.
export default function Galas() {
  const c = getContent();
  const { event, fundraising, program, galas, faq } = c;
  const items = [...galas.items].sort((a, b) => a.year - b.year);
  const year = Number(event.date.slice(0, 4));
  const earliest = items.length ? Math.min(...items.map((g) => g.year)) : year;
  const steps: TotalStep[] = [
    ...items.map((g) => ({
        year: g.year,
        word: g.word,
        amount: g.raised ?? 0,
        unpublished: g.raised === null,
        approx: g.approx,
        causes: g.causes,
        meta: [g.when, g.where, g.format].filter(Boolean).join(" · "),
      })),
    {
      year,
      word: event.word,
      amount: fundraising.raised,
      approx: false,
      causes: c.causes.map((x) => x.name),
      meta: `${longDate(event.date)} · ${event.venue}`,
      current: true,
    },
  ];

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
          Each Beyond Borders class selects one word and builds its charity gala around it. Below are the galas on record, the amount each
          raised, and the organizations each one supported. Since {program.founded}, Beyond Borders students have raised{" "}
          <span className="money">{money(program.totalRaised)}</span>.
          {earliest > program.founded + 1 && (
            <>
              {" "}No records were found for the {program.founded + 1} to {earliest - 1} galas; if you have them,{" "}
              {c.sponsorship.contactEmail ? (
                <a className="link" href={`mailto:${c.sponsorship.contactEmail}?subject=${encodeURIComponent("A Beyond Borders gala record")}`}>
                  please let us know
                </a>
              ) : (
                "please let us know"
              )}
              .
            </>
          )}
        </p>
      </section>

      <section className="section" style={{ paddingTop: 0, borderTop: 0 }} aria-label="Totals by year, oldest first">
        <ScrollTotals steps={steps} goal={fundraising.goal} sponsorHref="/sponsors/#sponsor-form" />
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
