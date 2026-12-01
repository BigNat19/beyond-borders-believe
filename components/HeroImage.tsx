import heroMeta from "@/lib/generated/hero.json";
import { asset } from "@/lib/asset";
import { getContent } from "@/lib/content";

/** The hero photo in AVIF, WebP and JPG, made by scripts/build-images.mjs from hero.image.
 *  It fills the whole hero behind the words (a navy shade keeps them readable). */
export function HeroImage() {
  const { hero } = getContent();
  const { widths, width, height, version } = heroMeta;
  const set = (ext: string) => widths.map((w) => `${asset(`/images/generated/hero-${w}.${ext}`)}?v=${version} ${w}w`).join(", ");
  // Desktop: the photo spans the viewport. Phones: it fills the top 46% of the screen, so cover
  // renders it at that height times its aspect ratio.
  const ratio = width / height;
  const sizes = `(min-width: 960px) 100vw, ${Math.ceil(46 * ratio)}vh`;
  return (
    <div className="hero__media">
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
