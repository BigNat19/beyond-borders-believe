"use client";

// A schematic top-down plan of the River Run Centre (Guelph), drawn flat in the site's navy and
// gold. Each perk lives at one "spot" (content/site.json → sponsorship.perks[].spot). Spots the
// open tier includes are solid gold; the rest are dashed outlines. The bar and The Bridge are
// context only. Room names from riverrun.ca where it lists them (Main Stage 787 seats, Studio
// Theatre, Canada Company Hall with its glass wall onto the Speed River and John Galt Park).
import type { ReactNode } from "react";
import type { BoxId } from "@/lib/content-schema";
import { StageSeating, boxName } from "./StageSeating";

export type SpotId =
  | "hall-banner" | "slideshow" | "stage" | "seats" | "showroom-banner" | "program" | "entrance-banner"
  | "online-social" | "online-featured" | "online-posts" | "online-videos" | "after-plaque" | "after-tax";

/** Where each spot is, in words (used in the caption under the map). */
export const SPOT_PHRASE: Record<SpotId, string> = {
  "hall-banner": "Banner in Canada Company Hall",
  slideshow: "Slideshow in Canada Company Hall",
  stage: "Performance on the Main Stage",
  seats: "Box tickets for the Main Stage",
  "showroom-banner": "Banner in the Studio Theatre",
  program: "Program at the box office",
  "entrance-banner": "Your banner at the Woolwich St. entrance",
  "online-social": "Social media recognition online",
  "online-featured": "Featured social media placement online",
  "online-posts": "3 featured social media posts online",
  "online-videos": "Your logo in the event videos",
  "after-plaque": "Plaque of appreciation after the night",
  "after-tax": "Tax receipt after the night",
};

const CHIPS: { group: string; spots: { id: SpotId; label: string; icon: ReactNode }[] }[] = [
  {
    group: "Online",
    spots: [
      { id: "online-social", label: "Social media recognition", icon: <path d="M3 4h10v7H7l-3 2v-2H3z" /> },
      { id: "online-featured", label: "Featured social placement", icon: <path d="M8 2.5a3.5 3.5 0 0 1 3.5 3.5c0 2.6-3.5 7-3.5 7S4.5 8.6 4.5 6A3.5 3.5 0 0 1 8 2.5zM8 5v2" /> },
      { id: "online-posts", label: "3 featured social posts", icon: <path d="M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4z" /> },
      { id: "online-videos", label: "Event videos", icon: <path d="M2.5 3.5h11v9h-11zM7 6v4l3-2z" /> },
    ],
  },
  {
    group: "After the night",
    spots: [
      { id: "after-plaque", label: "Plaque of appreciation", icon: <path d="M3 2.5h10v11H3zM5.5 5.5h5M5.5 8h5M5.5 10.5h3" /> },
      { id: "after-tax", label: "Tax receipt", icon: <path d="M4 2.5h8v11l-2-1.2-2 1.2-2-1.2-2 1.2zM6 6h4M6 8.5h4" /> },
    ],
  },
];

export const MAP_SPOTS: SpotId[] = ["hall-banner", "slideshow", "stage", "seats", "showroom-banner", "program", "entrance-banner"];
export const ALL_SPOTS: SpotId[] = [...MAP_SPOTS, ...CHIPS.flatMap((g) => g.spots.map((s) => s.id))];

type Props = {
  tierName: string;
  lit: Set<SpotId>;
  wideProgram: boolean;
  active: SpotId | null;
  unlocks: Partial<Record<SpotId, string>>;
  onSpot: (spot: SpotId | null) => void;
  boxes: BoxId[];
};

export function VenueMap({ tierName, lit, wideProgram, active, unlocks, onSpot, boxes }: Props) {
  // one spot shape: gold when included, dashed when not, white outline when highlighted
  const spot = (id: SpotId, shape: ReactNode, label?: ReactNode) => (
    <g
      className={`vm-spot${lit.has(id) ? " is-lit" : ""}${active === id ? " is-active" : ""}`}
      data-spot={id}
      onMouseEnter={() => onSpot(id)}
      onMouseLeave={() => onSpot(null)}
    >
      {shape}
      {label}
    </g>
  );
  const progW = wideProgram ? 150 : 90;

  return (
    <div className="vm">
      <svg className="vm__svg" viewBox="0 0 440 700" role="img" aria-label={`Venue floor plan showing where ${tierName} perks appear`}>
        <text className="vm-muted" x="220" y="16" textAnchor="middle">Speed River and John Galt Park</text>

        <rect className="vm-room" x="150" y="28" width="140" height="48" rx="4" />
        <text className="vm-label vm-label--tight" x="220" y="57" textAnchor="middle">Riverside patio</text>
        <line className="vm-link" x1="220" y1="76" x2="220" y2="96" />

        {/* floor-to-ceiling glass wall */}
        <line className="vm-glass" x1="12" y1="98" x2="428" y2="98" />
        <line className="vm-glass" x1="12" y1="103" x2="428" y2="103" />

        <rect className="vm-room" x="12" y="112" width="416" height="210" rx="4" />
        {spot("hall-banner", <rect x="28" y="122" width="384" height="16" rx="2" />)}
        <rect className="vm-context" x="28" y="160" width="80" height="70" rx="3" />
        <text className="vm-label" x="68" y="200" textAnchor="middle">Bar</text>
        {spot(
          "slideshow",
          <>
            <rect x="150" y="160" width="120" height="62" rx="3" />
            <line x1="210" y1="222" x2="210" y2="236" />
          </>,
          <text className="vm-on" x="210" y="196" textAnchor="middle">Slideshow</text>,
        )}
        <rect className="vm-context vm-context--outline" x="300" y="160" width="112" height="90" rx="3" />
        <text className="vm-label vm-label--tight" x="356" y="200" textAnchor="middle">The Bridge</text>
        <text className="vm-muted" x="356" y="218" textAnchor="middle">upper level</text>
        <text className="vm-label vm-label--room" x="28" y="306">Canada Company Hall</text>

        <line className="vm-link" x1="137" y1="322" x2="137" y2="346" />
        <line className="vm-link" x1="352" y1="322" x2="352" y2="346" />

        <rect className="vm-room" x="12" y="346" width="250" height="180" rx="4" />
        {spot("stage", <rect x="40" y="360" width="194" height="30" rx="2" />, <text className="vm-on" x="137" y="380" textAnchor="middle">Stage</text>)}
        {spot(
          "seats",
          <>
            <rect x="60" y="420" width="154" height="10" rx="2" />
            <rect x="60" y="438" width="154" height="10" rx="2" />
          </>,
        )}
        <text className="vm-muted" x="137" y="470" textAnchor="middle">box tickets</text>
        <text className="vm-label vm-label--room" x="137" y="510" textAnchor="middle">Main Stage · 787 seats</text>

        <rect className="vm-room" x="276" y="346" width="152" height="180" rx="4" />
        {spot("showroom-banner", <rect x="292" y="388" width="120" height="16" rx="2" />)}
        <text className="vm-label vm-label--room" x="352" y="492" textAnchor="middle">Studio Theatre</text>
        <text className="vm-muted" x="352" y="510" textAnchor="middle">showroom</text>

        <line className="vm-link" x1="137" y1="526" x2="137" y2="548" />
        <rect className="vm-room" x="12" y="548" width="250" height="72" rx="4" />
        {spot("program", <rect x={137 - progW / 2} y="566" width={progW} height="20" rx="2" />)}
        <text className="vm-label vm-label--room" x="137" y="608" textAnchor="middle">Box office</text>

        <line className="vm-link" x1="137" y1="620" x2="137" y2="642" />
        <rect className="vm-room" x="12" y="642" width="250" height="44" rx="4" />
        <text className="vm-label" x="137" y="669" textAnchor="middle">Woolwich St. entrance</text>
        {spot("entrance-banner", <rect x="274" y="628" width="16" height="66" rx="2" />)}
      </svg>

      <p className="vm__title">Inside the Main Stage</p>
      <StageSeating lit={lit} active={active} boxes={boxes} onSpot={onSpot} />
      <p className="vm__note">
        {!lit.has("seats")
          ? unlocks.seats
            ? `Free box tickets come with the ${unlocks.seats} tier. `
            : ""
          : boxes.length
            ? `Your box: ${boxes.map(boxName).join("; ")}. `
            : "The 12 private boxes are marked; the sales team confirms which one is yours. "}
        Outer boxes are on the balcony level, inner ones on the orchestra level; A is nearest the stage.
      </p>

      <div className="vm-chips">
        {CHIPS.map((g) => (
          <div className="vm-chips__row" key={g.group}>
            <span className="vm-chips__group">{g.group}</span>
            <ul className="vm-chips__list">
              {g.spots.map((s) => {
                const on = lit.has(s.id);
                return (
                  <li
                    key={s.id}
                    tabIndex={0}
                    className={`vm-chip${on ? " is-lit" : ""}${active === s.id ? " is-active" : ""}`}
                    data-spot={s.id}
                    onMouseEnter={() => onSpot(s.id)}
                    onMouseLeave={() => onSpot(null)}
                    onFocus={() => onSpot(s.id)}
                    onBlur={() => onSpot(null)}
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                      {s.icon}
                    </svg>
                    <span>
                      {s.label}
                      {!on && unlocks[s.id] ? ` · ${unlocks[s.id]}` : ""}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
