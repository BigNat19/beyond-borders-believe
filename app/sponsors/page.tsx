import type { Metadata } from "next";
import { DonateBox } from "@/components/DonateBox";
import { SponsorForm } from "@/components/SponsorForm";
import { SponsorTiers, type TierView } from "@/components/SponsorTiers";
import type { SpotId } from "@/components/VenueMap";
import { asset } from "@/lib/asset";
import { formEndpoint, getContent, money, perksOf, phoneText, telHref } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/sponsors/" },
  title: "Sponsors",
  description: "Sponsorship tiers for the Beyond Borders Believe charity gala in Guelph, from $1,000 to $10,000, what each one includes and where it shows up at the venue.",
};

export default function Sponsors() {
  const c = getContent();
  const { sponsorship, sponsors, pastSupporters } = c;
  const tiersDesc = [...sponsorship.tiers].sort((a, b) => b.amount - a.amount);
  const sorted = [...sponsorship.tiers].sort((a, b) => a.amount - b.amount);
  const steps = sorted.length - 1 || 1;
  const views: TierView[] = sorted.map((t, i) => ({
    id: t.id,
    name: t.name,
    price: money(t.amount) + (t.orMore ? " or more" : ""),
    step: Math.round((i / steps) * 3),
    perks: perksOf(c, t).map((p) => ({ id: p.id, label: p.label, spot: p.spot as SpotId, replaces: p.replaces })),
  }));
  const endpoint = formEndpoint(c);
  const phone = sponsorship.contactPhone.trim();
  const byTier = tiersDesc.map((t) => ({ tier: t, list: sponsors.filter((s) => s.tierId === t.id) })).filter((g) => g.list.length);

  return (
    <>
      <section className="wrap page-head" aria-labelledby="sponsors-title">
        <h1 id="sponsors-title">Sponsor the gala</h1>
        <p className="lead">
          The generosity of local businesses makes this evening possible. Please review the sponsorship levels below and select the one that
          best suits your business.
        </p>
      </section>

      <section className="section" style={{ paddingTop: 0, borderTop: 0 }} aria-label="Sponsorship tiers">
        <div className="wrap">
          <SponsorTiers tiers={views} boxes={sponsorship.boxes} />
          <DonateBox id="donate" />
        </div>
      </section>

      <section className="section sponsor-form" id="sponsor-form" aria-labelledby="form-title">
        <div className="wrap sponsor-form__grid">
          <div className="sponsor-form__intro">
            <h2 id="form-title">Become a sponsor</h2>
            <p className="lead">Share a few details about your business and the sponsorship level you are considering, and the Beyond Borders sales team will follow up with you.</p>
            {phone && (
              <div className="sponsor-form__call">
                <p>Prefer to speak with someone directly?</p>
                <a className="link link--tap sponsor-form__phone" href={telHref(phone)}>
                  Call the director at {phoneText(phone)}
                </a>
              </div>
            )}
          </div>
          {endpoint ? (
            <SponsorForm endpoint={endpoint} tiers={sorted.map((t) => ({ id: t.id, name: t.name }))} subject="Sponsor inquiry" mailTo={sponsorship.contactEmail.trim() || undefined} />
          ) : (
            <p className="note">The sponsor form isn&apos;t connected yet.{phone ? " Please call the director." : ""}</p>
          )}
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
