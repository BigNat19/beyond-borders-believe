import type { Metadata } from "next";
import { SponsorButton, SponsorComingSoon } from "@/components/SponsorButton";
import { TierLadder } from "@/components/TierLadder";
import { asset } from "@/lib/asset";
import { getContent, money } from "@/lib/content";

export const metadata: Metadata = {
  title: "Sponsors",
  description: "Sponsorship tiers for the Beyond Borders Believe charity gala in Guelph, from $1,000 to $10,000 or more, and what each one includes.",
};

export default function Sponsors() {
  const c = getContent();
  const { sponsorship, sponsors, pastSupporters, program } = c;
  const tiersDesc = [...sponsorship.tiers].sort((a, b) => b.amount - a.amount);
  const byTier = tiersDesc.map((t) => ({ tier: t, list: sponsors.filter((s) => s.tierId === t.id) })).filter((g) => g.list.length);

  return (
    <>
      <section className="wrap page-head" aria-labelledby="sponsors-title">
        <h1 id="sponsors-title">Sponsor the gala</h1>
        <p className="lead">
          Local businesses make the night possible. Last year&apos;s gala, {program.lastYear.name}, raised{" "}
          <span className="money">{money(program.lastYear.raised)}</span> for the community. Choose the tier that fits your business.
        </p>
      </section>

      <section className="section" style={{ paddingTop: 0, borderTop: 0 }} aria-label="Sponsorship tiers">
        <div className="wrap">
          <TierLadder headingLevel={2} />
          <div className="btn-row btn-row--stack" style={{ marginTop: "var(--s-7)" }}>
            <SponsorButton />
          </div>
          <SponsorComingSoon />
        </div>
      </section>

      {byTier.length > 0 && (
        <section className="section" aria-labelledby="wall-title">
          <div className="wrap">
            <h2 id="wall-title" className="section__head" style={{ fontSize: "var(--t-h2)" }}>
              This year&apos;s sponsors
            </h2>
            {byTier.map(({ tier, list }) => (
              <div className="wall__group" key={tier.id}>
                <h3>{tier.name}</h3>
                <ul className="wall">
                  {list.map((s) => {
                    const inner = s.logo ? <img src={asset(s.logo)} alt={s.name} loading="lazy" decoding="async" /> : <span>{s.name}</span>;
                    return (
                      <li key={s.id}>
                        {s.url ? (
                          <a href={s.url} rel="noopener" className="link">
                            {inner}
                          </a>
                        ) : (
                          inner
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {pastSupporters.length > 0 && (
        <section className="section" aria-labelledby="past-title">
          <div className="wrap">
            <h2 id="past-title" className="section__head" style={{ fontSize: "var(--t-h2)" }}>
              Past supporters
            </h2>
            <ul className="wall">
              {pastSupporters.map((s) => (
                <li key={s.id}>{s.name}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
