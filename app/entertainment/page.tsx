// Built like any page; when entertainment.visible is false, scripts/postbuild.mjs removes it
// from out/, and the nav, footer and sitemap leave it out, so GitHub Pages serves 404.html.
import type { Metadata } from "next";
import { asset } from "@/lib/asset";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/entertainment/" },
  title: "Entertainment",
  description: "The performers at the Beyond Borders Believe charity gala.",
};

export default function Entertainment() {
  const { entertainment, event } = getContent();
  return (
    <>
      <section className="wrap page-head" aria-labelledby="ent-title">
        <h1 id="ent-title">Entertainment</h1>
        <p className="lead">Performers on the night at the {event.venue}.</p>
      </section>
      <section className="section" style={{ paddingTop: 0, borderTop: 0 }} aria-label="Performers">
        <div className="wrap">
          {entertainment.performers.length ? (
            <ul className="people">
              {entertainment.performers.map((p) => (
                <li className="person" key={p.id}>
                  {p.photo && (
                    <img className="person__photo" src={asset(p.photo)} alt={p.photoAlt || p.name} width={440} height={550} loading="lazy" decoding="async" />
                  )}
                  <h2 className="person__name">{p.name}</h2>
                  {p.line && <p className="person__role">{p.line}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="lead">Performers will be announced here.</p>
          )}
        </div>
      </section>
    </>
  );
}
