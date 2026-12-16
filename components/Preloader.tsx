import { asset } from "@/lib/asset";

/** The opening logo: the Beyond Borders badge turns over into the Believe badge, then the site
 *  fades in (about 2.6 s, once per browser tab). It only shows while html.pl-on is set by the head
 *  script in app/layout.tsx, so without scripts, or on later pages, it never appears. */
export function Preloader() {
  return (
    <div className="pl" aria-hidden="true">
      <div className="pl__stage">
        <div className="pl__coin">
          <img className="pl__face" src={asset("/brand/coin-bb.webp")} alt="" width={560} height={560} decoding="sync" fetchPriority="high" />
          <img className="pl__face pl__face--back" src={asset("/brand/coin-believe.webp")} alt="" width={560} height={560} decoding="sync" fetchPriority="high" />
        </div>
      </div>
    </div>
  );
}
