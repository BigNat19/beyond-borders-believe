"use client";

// The sponsor tiers on /sponsors. Closed: the four cards side by side, each with a
// "See the X tier" button. Open: the chosen tier fills most of the row with its perk list and
// the venue map; the other tiers sit in a narrow column (a row of pills on phones) and switch
// the open tier. X or Esc closes and returns focus to the button that opened it.
// Deep links: #sponsors-bronze … #sponsors-spotlight open that tier on load.
import { useCallback, useEffect, useRef, useState } from "react";
import { SpotlightCard } from "./SpotlightCard";
import { Tick } from "./icons";
import type { BoxId } from "@/lib/content-schema";
import { boxName } from "./StageSeating";
import { ALL_SPOTS, MAP_SPOTS, SPOT_PHRASE, VenueMap, type SpotId } from "./VenueMap";

export type TierPerk = { id: string; label: string; spot: SpotId; replaces?: string[] };
export type TierView = { id: string; name: string; price: string; step: number; perks: TierPerk[] };

type Hover = { spot: SpotId; perkId?: string } | null;

const PANEL_ID = "tier-panel";

export function SponsorTiers({ tiers, boxes = [] }: { tiers: TierView[]; boxes?: BoxId[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [hover, setHover] = useState<Hover>(null);
  const openers = useRef(new Map<string, HTMLButtonElement | null>());
  const section = useRef<HTMLDivElement>(null);

  // Instant swap: the opened panel fades in with CSS (350ms ease-out, none under reduced motion).
  // View Transitions were tried first and dropped: on this page they took up to 3s and blocked clicks.
  const go = useCallback((next: string | null, opts: { focusBack?: string } = {}) => {
    setOpen(next);
    setHover(null);
    const url = window.location.pathname + window.location.search + (next ? `#sponsors-${next}` : "");
    window.history.replaceState(window.history.state, "", url);
    if (!next && opts.focusBack) {
      const id = opts.focusBack;
      requestAnimationFrame(() => openers.current.get(id)?.focus());
    }
  }, []);

  // deep links on load and when the hash changes
  useEffect(() => {
    const fromHash = () => {
      const m = window.location.hash.match(/^#sponsors-([a-z0-9-]+)$/);
      if (m && tiers.some((t) => t.id === m[1])) {
        setOpen(m[1]);
        requestAnimationFrame(() => section.current?.scrollIntoView({ block: "start" }));
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [tiers]);

  // Esc closes
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") go(null, { focusBack: open });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, go]);

  const index = tiers.findIndex((t) => t.id === open);
  const tier = index >= 0 ? tiers[index] : null;

  return (
    <div ref={section} id="sponsor-tiers" className={`tierview${tier ? " is-open" : ""}`}>
      {!tier ? (
        <div className="tiers">
          {tiers.map((t) => (
            <div key={t.id} className="tierview__card">
              <SpotlightCard step={t.step}>
                <div className="tier" data-step={t.step} id={`tier-${t.id}`}>
                  <h2 className="tier__name">{t.name}</h2>
                  <p className="tier__amount money">{t.price}</p>
                  <ul className="tier__list">
                    {t.perks.map((p) => (
                      <li key={p.id}>
                        <Tick />
                        <span>{p.label}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="btn btn--outline tier__open"
                    aria-expanded={false}
                    aria-controls={PANEL_ID}
                    ref={(el) => {
                      openers.current.set(t.id, el);
                    }}
                    onClick={() => go(t.id)}
                  >
                    See the {t.name} tier
                  </button>
                </div>
              </SpotlightCard>
            </div>
          ))}
        </div>
      ) : (
        <div className="tierview__open">
          <OpenTier boxes={boxes} tier={tier} below={index > 0 ? tiers[index - 1] : null} tiers={tiers} hover={hover} setHover={setHover} onClose={() => go(null, { focusBack: tier.id })} />
          <ul className="tierview__others" aria-label="Other tiers">
            {tiers
              .filter((t) => t.id !== tier.id)
              .map((t) => (
                <li key={t.id}>
                  <button type="button" className="tierview__other" data-step={t.step} aria-expanded={false} aria-controls={PANEL_ID} onClick={() => go(t.id)}>
                    <span className="tierview__other-name">{t.name}</span>
                    <span className="money">{t.price}</span>
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function OpenTier({
  boxes,
  tier,
  below,
  tiers,
  hover,
  setHover,
  onClose,
}: {
  boxes: BoxId[];
  tier: TierView;
  below: TierView | null;
  tiers: TierView[];
  hover: Hover;
  setHover: (h: Hover) => void;
  onClose: () => void;
}) {
  // a perk is "new" when the tier below has neither it nor a perk that replaces it
  const belowIds = new Set(below?.perks.map((p) => p.id) ?? []);
  const belowCovers = new Set(below?.perks.flatMap((p) => p.replaces ?? []) ?? []);
  const isNew = (p: TierPerk) => Boolean(below) && !belowIds.has(p.id) && !belowCovers.has(p.id);
  const newCount = tier.perks.filter(isNew).length;

  const lit = new Set<SpotId>(tier.perks.map((p) => p.spot));
  const wideProgram = tier.perks.some((p) => p.id === "full-program");
  // for each spot this tier doesn't light, the lowest tier that does
  const unlocks: Partial<Record<SpotId, string>> = {};
  for (const s of ALL_SPOTS) {
    if (lit.has(s)) continue;
    const t = tiers.find((x) => x.perks.some((p) => p.spot === s));
    if (t) unlocks[s] = t.name;
  }
  const total = new Set<SpotId>(tiers.flatMap((t) => t.perks.map((p) => p.spot))).size;

  const active = hover?.spot ?? null;
  const caption = active
    ? `${active === "seats" && boxes.length ? `Box tickets: ${boxes.map(boxName).join("; ")}` : SPOT_PHRASE[active]} · ${lit.has(active) ? "included" : unlocks[active] ? `unlocks at ${unlocks[active]}` : "not part of this tier"}`
    : `Your business is featured in ${lit.size} of ${total} places. Select a perk to see where it appears.`;

  // "Everything in Silver, plus more" only when it is true: every perk of the tier below is here,
  // or replaced by a bigger version of it; otherwise the honest count.
  const covers = new Set(tier.perks.flatMap((p) => [p.id, ...(p.replaces ?? [])]));
  const stacks = Boolean(below) && below!.perks.every((p) => covers.has(p.id));
  const sub = !below
    ? `${tier.perks.length} perks`
    : stacks
      ? `Everything in ${below.name}, plus more`
      : `${tier.perks.length} perks · ${newCount} new at this tier`;

  return (
    <section id={PANEL_ID} className="tierpanel" data-step={tier.step} aria-labelledby="tierpanel-title" key={tier.id}>
      <header className="tierpanel__head">
        <div>
          <h2 id="tierpanel-title" className="tierpanel__name">
            {tier.name}
          </h2>
          <p className="tierpanel__price money">{tier.price}</p>
          <p className="tierpanel__sub">{sub}</p>
        </div>
        <button type="button" className="tierpanel__close" aria-label="Back to all tiers" onClick={onClose} autoFocus>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      </header>

      <div className="tierpanel__body">
        <ul className="tierpanel__perks" aria-label={`${tier.name} perks`}>
          {tier.perks.map((p) => {
            const on = active === p.spot;
            return (
              <li
                key={p.id}
                tabIndex={0}
                className={on ? "is-active" : undefined}
                onMouseEnter={() => setHover({ spot: p.spot, perkId: p.id })}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover({ spot: p.spot, perkId: p.id })}
                onBlur={() => setHover(null)}
              >
                <Tick />
                <span>{p.label}</span>
                {isNew(p) && <span className="tierpanel__new">New</span>}
              </li>
            );
          })}
        </ul>
        <div className="tierpanel__map">
          <VenueMap
            tierName={tier.name}
            lit={lit}
            wideProgram={wideProgram}
            active={active}
            unlocks={unlocks}
            onSpot={(s) => setHover(s ? { spot: s } : null)}
            boxes={boxes}
          />
          <p className="tierpanel__caption" aria-live="polite">
            {caption}
          </p>
        </div>
      </div>

      <a
        className="btn btn--primary tierpanel__cta"
        href="#sponsor-form"
        onClick={() => window.dispatchEvent(new CustomEvent("sponsor-tier", { detail: tier.id }))}
      >
        Become a {tier.name} sponsor
      </a>
    </section>
  );
}

export { MAP_SPOTS };
