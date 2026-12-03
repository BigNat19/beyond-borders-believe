"use client";

// The River Run Centre Main Stage seating, drawn flat from its published seating plan: the stage
// at the bottom, front rows AA-CC, orchestra rows A-P, the accessible row Q, rear orchestra R-W,
// the balcony A-F, and the 12 private boxes (orchestra boxes A-C and balcony boxes A-C on each
// side). Rows are drawn as bands, not single seats. The boxes belong to the "seats" spot (free box
// tickets): sponsorship.boxes in content/site.json names the sponsor's box; empty = all boxes lit,
// as the box isn't assigned yet.
import type { BoxId } from "@/lib/content-schema";
import type { SpotId } from "./VenueMap";

type Props = {
  lit: Set<SpotId>;
  active: SpotId | null;
  boxes: BoxId[];
  onSpot: (spot: SpotId | null) => void;
  /** where to draw it inside the venue floor plan (its own 440 x 520 drawing, scaled) */
  at: { x: number; y: number; scale: number };
};

// box geometry: [x, y] of each box's top-left; boxes are 20 x 34
const W = 20, H = 34;
const BOXES: Record<BoxId, [number, number]> = {
  "balcony-left-c": [10, 150], "balcony-left-b": [10, 190], "balcony-left-a": [10, 230],
  "balcony-right-c": [410, 150], "balcony-right-b": [410, 190], "balcony-right-a": [410, 230],
  "orchestra-left-c": [44, 262], "orchestra-left-b": [44, 302], "orchestra-left-a": [44, 342],
  "orchestra-right-c": [376, 262], "orchestra-right-b": [376, 302], "orchestra-right-a": [376, 342],
};

/** "Orchestra box A, left side" */
export function boxName(id: BoxId) {
  const [lvl, side, b] = id.split("-");
  return `${lvl[0].toUpperCase()}${lvl.slice(1)} box ${b.toUpperCase()}, ${side} side`;
}

// rows as gently curved bands (a quadratic curve sagging toward the stage)
function band(x1: number, x2: number, y: number, sag: number) {
  return `M${x1} ${y}Q${(x1 + x2) / 2} ${y + sag} ${x2} ${y}`;
}

export function StageSeating({ lit, active, boxes, onSpot, at }: Props) {
  const decided = boxes.length > 0;
  const sponsorBox = (id: BoxId) => !decided || boxes.includes(id);
  const seatsLit = lit.has("seats");
  const cls = (id: SpotId) => `vm-spot${lit.has(id) ? " is-lit" : ""}${active === id ? " is-active" : ""}`;

  const rows = (from: number, count: number, gap: number, blocks: [number, number][], sag: number) =>
    Array.from({ length: count }, (_, i) =>
      blocks.map(([a, b], j) => <path key={`${from}-${i}-${j}`} className="ss-row" d={band(a, b, from + i * gap, sag)} />),
    );

  return (
    <g className="ss" transform={`translate(${at.x} ${at.y}) scale(${at.scale})`} aria-label={`Main Stage seating plan${seatsLit ? (decided ? `, your box: ${boxes.map(boxName).join("; ")}` : ", with the private boxes marked") : ""}`}>
      {/* balcony A-F */}
      <text className="ss-label" x="220" y="18" textAnchor="middle">Balcony</text>
      {rows(34, 6, 13, [[70, 370]], 10)}

      {/* rear orchestra R-W: left, centre, right */}
      {rows(142, 6, 11, [[84, 150], [160, 280], [290, 356]], 6)}
      {/* row Q: wheelchair-accessible spaces */}
      <path className="ss-row ss-row--access" d={band(160, 280, 214, 6)} />
      <path className="ss-row ss-row--access" d={band(90, 140, 230, 4)} />
      <path className="ss-row ss-row--access" d={band(300, 350, 230, 4)} />
      {/* orchestra A-P */}
      {rows(250, 15, 10, [[84, 150], [160, 280], [290, 356]], 6)}
      <text className="ss-label" x="220" y="418" textAnchor="middle">Orchestra</text>
      {/* front rows AA-CC */}
      {rows(424, 3, 9, [[110, 150], [160, 280], [290, 330]], 4)}

      {/* the stage */}
      <g className={cls("stage")} data-spot="stage" onMouseEnter={() => onSpot("stage")} onMouseLeave={() => onSpot(null)}>
        <path d="M70 462 Q220 446 370 462 L370 508 L70 508 Z" />
        <text className="vm-on ss-stage" x="220" y="496" textAnchor="middle">Stage</text>
      </g>

      {/* the 12 boxes */}
      {(Object.keys(BOXES) as BoxId[]).map((id) => {
        const [x, y] = BOXES[id];
        const letter = id.slice(-1).toUpperCase();
        const mine = sponsorBox(id);
        const label = <text className="ss-box-letter" x={x + W / 2} y={y + H / 2 + 4} textAnchor="middle">{letter}</text>;
        if (!mine)
          return (
            <g key={id}>
              <rect className="vm-context vm-context--outline" x={x} y={y} width={W} height={H} rx="3" />
              {label}
            </g>
          );
        return (
          <g key={id} className={cls("seats")} data-spot="seats" data-box={id} onMouseEnter={() => onSpot("seats")} onMouseLeave={() => onSpot(null)}>
            <rect x={x} y={y} width={W} height={H} rx="3" />
            {label}
          </g>
        );
      })}
    </g>
  );
}
