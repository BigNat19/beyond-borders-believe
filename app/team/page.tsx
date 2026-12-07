// The team page: the class in one group photo with a headline beside it, then (once the team
// adds them to content/site.json) a card for each student leader and teacher.
// When team.visible is false, scripts/postbuild.mjs removes this page from out/, and the nav,
// footer and sitemap leave it out, so GitHub Pages serves 404.html.
import type { Metadata } from "next";
import teamMeta from "@/lib/generated/team.json";
import { asset } from "@/lib/asset";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  alternates: { canonical: "/team/" },
  title: "Our Team",
  description: "The Grade 12 students and teachers behind the Beyond Borders Believe charity gala in Guelph.",
};

function TeamPhoto() {
  const { team } = getContent();
  const { widths, width, height, version } = teamMeta;
  if (!team.photo || !widths.length) return null;
  const set = (ext: string) => widths.map((w) => `${asset(`/images/generated/team-${w}.${ext}`)}?v=${version} ${w}w`).join(", ");
  const sizes = `(min-width: 960px) min(58vw, ${width}px), 100vw`;
  return (
    <picture className="team-hero__photo">
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={`${asset(`/images/generated/team-${width}.jpg`)}?v=${version}`}
        srcSet={set("jpg")}
        sizes={sizes}
        width={width}
        height={height}
        alt={team.photoAlt || "The Beyond Borders class"}
        fetchPriority="high"
        decoding="async"
        style={{ objectPosition: team.objectPosition }}
      />
    </picture>
  );
}

export default function Team() {
  const { team } = getContent();
  const groups = [
    { id: "student", title: "Student leaders", list: team.members.filter((m) => m.group === "student") },
    { id: "teacher", title: "Teachers", list: team.members.filter((m) => m.group === "teacher") },
  ].filter((g) => g.list.length);

  return (
    <>
      <section className="team-hero" aria-labelledby="team-title">
        <div className="wrap team-hero__grid">
          <div className="team-hero__copy">
            <h1 id="team-title">{team.headline}</h1>
            {team.intro && <p className="lead">{team.intro}</p>}
          </div>
          <TeamPhoto />
        </div>
      </section>

      {groups.map((g) => (
        <section className="section" aria-labelledby={`team-${g.id}`} key={g.id}>
          <div className="wrap">
            <h2 id={`team-${g.id}`} className="section__head" style={{ fontSize: "var(--t-h2)" }}>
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
      ))}
    </>
  );
}
