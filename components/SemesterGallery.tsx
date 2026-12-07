import galleryMeta from "@/lib/generated/gallery.json";
import { asset } from "@/lib/asset";
import { getContent } from "@/lib/content";
import { Carousel, type Slide } from "./Carousel";

type Meta = { version: string; widths: number[]; width: number; height: number };

/** "This semester so far": the photos in content/site.json "gallery", in that order, made into
 *  AVIF/WebP/JPG by scripts/build-images.mjs. Hidden when the gallery is empty. */
export function SemesterGallery() {
  const { gallery } = getContent();
  const meta = galleryMeta as Record<string, Meta>;
  const slides: Slide[] = gallery
    .filter((g) => meta[g.id])
    .map((g) => {
      const m = meta[g.id];
      const set = (ext: string) => m.widths.map((w) => `${asset(`/images/generated/gallery-${g.id}-${w}.${ext}`)}?v=${m.version} ${w}w`).join(", ");
      return {
        id: g.id,
        alt: g.alt,
        width: m.width,
        height: m.height,
        avif: set("avif"),
        webp: set("webp"),
        jpg: set("jpg"),
        src: `${asset(`/images/generated/gallery-${g.id}-${m.width}.jpg`)}?v=${m.version}`,
      };
    });
  if (!slides.length) return null;
  return (
    <section className="section semester" aria-labelledby="semester-title">
      <div className="wrap">
        <div className="section__head">
          <h2 id="semester-title">This semester so far</h2>
          <p className="lead">The class behind Believe, from the first week of the semester to the present.</p>
        </div>
      </div>
      <Carousel slides={slides} label="Photos from this semester" />
    </section>
  );
}
