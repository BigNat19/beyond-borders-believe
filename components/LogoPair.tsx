import { asset } from "@/lib/asset";

/** The event's Believe badge with the official Beyond Borders badge beside it. Both are the
 *  supplied artwork cut to their circles by scripts/build-images.mjs (never redrawn). Pass
 *  `decorative` where a parent link already names them. */
export function LogoPair({ size, decorative = false, lazy = false, className = "" }: { size: number; decorative?: boolean; lazy?: boolean; className?: string }) {
  const badge = (name: string, src: number, alt: string) => (
    <picture>
      <source type="image/webp" srcSet={asset(`/brand/${name}-${src}.webp`)} />
      <img
        className="logo-pair__img"
        src={asset(`/brand/${name}-${src}.png`)}
        width={size}
        height={size}
        alt={decorative ? "" : alt}
        decoding="async"
        loading={lazy ? "lazy" : undefined}
      />
    </picture>
  );
  // the badge files: Believe at 192 (small uses) or 512 (large), Beyond Borders at 256
  const believeSrc = size > 96 ? 512 : 192;
  return (
    <span className={`logo-pair ${className}`.trim()} style={{ ["--logo" as string]: `${size}px` }}>
      {badge("believe-badge", believeSrc, "Beyond Borders Believe 2027 logo")}
      {badge("bb-badge", 256, "Beyond Borders logo, established 2012")}
    </span>
  );
}
