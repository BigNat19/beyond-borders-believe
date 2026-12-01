import heroMeta from "@/lib/generated/hero.json";
import { asset } from "@/lib/asset";
import { getContent } from "@/lib/content";

/** The hero photo in AVIF, WebP and JPG, made by scripts/build-images.mjs from hero.image.
 *  It is never shown wider or taller than its source (--src-w / --src-h cap the frame). */
export function HeroImage() {
  const { hero } = getContent();
  const { widths, width, height, version } = heroMeta;
  const set = (ext: string) => widths.map((w) => `${asset(`/images/generated/hero-${w}.${ext}`)}?v=${version} ${w}w`).join(", ");
  const sizes = "(min-width: 960px) 60vw, 100vw";
  return (
    <div className="hero__media" style={{ ["--src-w" as string]: `${width}px`, ["--src-h" as string]: `${height}px` }}>
      <picture>
        <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
        <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
        <img
          src={`${asset(`/images/generated/hero-${width}.jpg`)}?v=${version}`}
          srcSet={set("jpg")}
          sizes={sizes}
          width={width}
          height={height}
          alt={hero.alt}
          fetchPriority="high"
          decoding="async"
          style={{ objectPosition: hero.objectPosition }}
        />
      </picture>
    </div>
  );
}
