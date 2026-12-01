// Built like any page; when team.visible is false, scripts/postbuild.mjs removes it from out/,
// and the nav, footer and sitemap leave it out, so GitHub Pages serves 404.html.
import type { Metadata } from "next";
import { asset } from "@/lib/asset";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "The team",
  description: "The students and teachers behind the Beyond Borders Believe charity gala.",
};

export default function Team() {
  const { team, event } = getContent();
  const groups = [
    { id: "student", title: "Student leaders", list: team.members.filter((m) => m.group === "student") },
    { id: "teacher", title: "Teachers", list: team.members.filter((m) => m.group === "teacher") },
  ].filter((g) => g.list.length);

  return (
    <>
      <section className="wrap page-head" aria-labelledby="team-title">
        <h1 id="team-title">The team</h1>
        <p className="lead">The Grade 12 students and teachers producing {event.name}.</p>
      </section>
      {groups.length ? (
        groups.map((g, i) => (
          <section className="section" style={i === 0 ? { paddingTop: 0, borderTop: 0 } : undefined} aria-labelledby={`team-${g.id}`} key={g.id}>
            <div className="wrap">
              <h2 id={`team-${g.id}`} className="section__head" style={{ fontSize: "var(--t-h3)" }}>
                {g.title}
              </h2>
              <ul className="people">
                {g.list.map((m) => (
                  <li className="person" key={m.id}>
                    {m.headshot && <img className="person__photo" src={asset(m.headshot)} alt={m.name} width={440} height={550} loading="lazy" decoding="async" />}
                    <h3 className="person__name">{m.name}</h3>
                    <p className="person__role">{m.role}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))
      ) : (
        <section className="section" style={{ paddingTop: 0, borderTop: 0 }} aria-label="Team">
          <div className="wrap">
            <p className="lead">The team will be introduced here.</p>
          </div>
        </section>
      )}
    </>
  );
}
