import type { Metadata } from "next";
import { CauseList } from "@/components/CauseList";
import { SponsorButton } from "@/components/SponsorButton";
import { getContent, countWord } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/causes/" },
  title: "The Causes",
  description: "The local organizations the Beyond Borders Believe charity gala raises money for.",
};

export default function Causes() {
  const c = getContent();
  return (
    <>
      <section className="wrap page-head" aria-labelledby="causes-title">
        <h1 id="causes-title">The Causes</h1>
        <p className="lead">
          {c.event.name} is raising funds for {countWord(c.causes.length)} local organizations. Each name links to
          the organization&apos;s website.
        </p>
      </section>
      <section className="section" style={{ paddingTop: 0, borderTop: 0 }} aria-label="Causes">
        <div className="wrap">
          <CauseList headingLevel={2} />
          <div className="btn-row btn-row--stack" style={{ marginTop: "var(--s-8)" }}>
            <SponsorButton />
          </div>
        </div>
      </section>
    </>
  );
}
