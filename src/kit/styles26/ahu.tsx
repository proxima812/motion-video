import React from "react";
import { AbsoluteFill } from "remotion";
import { palette } from "../presets";
import { ease, lerp, progress, springAt, SPRING, tween } from "../../stage/motion";
import { Blob, blurIn, blurOut, Caption, GEIST, GEIST_MONO, Host, rgba, say, Words } from "./shared";

// Ahu - эксперт, style 2026 «Liquid Glass»: thick glass with a specular rim, a lens that magnifies the number,
// capsules that split off the card like drops, colour blobs drifting behind the glass. Palette family stays emerald / gold / forest.

const P = palette("ahu", "emerald");
export const AHU26_FRAMES = 420;

/** Liquid glass surface: frosted, saturated, bright rim + inner depth, soft coloured shadow */
export const liquidGlass = (r = 64, tint = P.main): React.CSSProperties => ({
  borderRadius: r,
  background: "linear-gradient(160deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.16) 48%, rgba(255,255,255,0.32) 100%)",
  backdropFilter: "blur(26px) saturate(1.9) brightness(1.06)",
  WebkitBackdropFilter: "blur(26px) saturate(1.9) brightness(1.06)",
  border: "1.5px solid rgba(255,255,255,0.85)",
  boxShadow: [
    "inset 0 2px 1px rgba(255,255,255,0.95)",
    "inset 0 -2px 1px rgba(255,255,255,0.35)",
    `inset 0 -24px 48px ${rgba(tint, 0.1)}`,
    `inset 18px 0 36px rgba(255,255,255,0.25)`,
    `0 40px 90px -20px ${rgba(tint, 0.35)}`,
    `0 10px 24px -8px ${rgba(tint, 0.18)}`,
  ].join(", "),
});

/** light sweeping across a glass surface (put inside, overflow hidden on the parent) */
const Sweep: React.FC<{ frame: number; at: number; dur?: number }> = ({ frame, at, dur = 50 }) => {
  const k = ease.inOut(progress(frame, at, at + dur));
  if (k <= 0 || k >= 1) return null;
  return <div style={{ position: "absolute", top: -200, bottom: -200, width: 180, left: lerp(-300, 1100, k), transform: "rotate(18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)", mixBlendMode: "soft-light" }} />;
};

const Bg: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ background: "#F3F8F5", overflow: "hidden" }}>
    <Blob frame={frame} x={250} y={520} r={330} color={P.vivid} opacity={0.75} />
    <Blob frame={frame} x={860} y={760} r={300} color="#D8C35A" opacity={0.55} phase={2} />
    <Blob frame={frame} x={560} y={1080} r={360} color={P.glow} opacity={0.9} phase={4} />
    <Blob frame={frame} x={900} y={300} r={200} color="#7ED3B2" opacity={0.6} phase={1} />
  </AbsoluteFill>
);

const Num: React.FC<{ v: string; color?: string }> = ({ v, color }) => (
  <div style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: 250, letterSpacing: "-0.06em", lineHeight: 1, color: color ?? "transparent", backgroundImage: color ? undefined : `linear-gradient(180deg, ${P.vivid}, ${P.main})`, WebkitBackgroundClip: "text", backgroundClip: "text", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
    {v}
  </div>
);

const CARD = { x: 100, y: 560, w: 880, h: 450 };

/** Card content (drawn twice: as is, and magnified inside the lens) */
const CardInner: React.FC<{ frame: number }> = ({ frame }) => {
  const n = tween(frame, 40, 120, 0, 4.7, ease.outExpo);
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <Num v={n.toFixed(1).replace(".", ",")} />
        <div style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 96, letterSpacing: "-0.04em", color: P.main }}>млн</div>
      </div>
      <div style={{ fontFamily: `${GEIST_MONO}, monospace`, fontSize: 28, letterSpacing: "0.08em", color: rgba(P.main, 0.6), textTransform: "uppercase" }}>татар в России · перепись 2021</div>
    </div>
  );
};

/** Lens: a glass disc that shows the card under it 1.4x bigger */
const Lens: React.FC<{ frame: number; cx: number; cy: number; r: number; k: number }> = ({ frame, cx, cy, r, k }) => (
  <div style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: "50%", overflow: "hidden", transform: `scale(${k})`, ...liquidGlass(r, P.main), background: "rgba(255,255,255,0.25)", backdropFilter: "none", WebkitBackdropFilter: "none" }}>
    <div style={{ position: "absolute", left: -(cx - r), top: -(cy - r), width: CARD.w, height: CARD.h, transform: "scale(1.42)", transformOrigin: `${cx}px ${cy}px` }}>
      <CardInner frame={frame} />
    </div>
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.9), inset 0 -14px 30px rgba(15,94,69,0.18), inset 0 16px 26px rgba(255,255,255,0.7)" }} />
  </div>
);

/** Capsules that split off the card like drops (squash and stretch on the spring) */
const Drop: React.FC<{ frame: number; at: number; x: number; y: number; dx: number; children: React.ReactNode }> = ({ frame, at, x, y, dx, children }) => {
  const t = springAt(frame, at, SPRING.bouncy);
  const s = Math.max(0, t);
  const stretch = 1 + Math.abs(1 - t) * 0.5 * (t < 1.2 ? 1 : 0);
  return (
    <div style={{ position: "absolute", left: x + dx * s, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1, s * 1.1) * stretch}, ${Math.min(1, s * 1.1) / stretch})`, opacity: Math.min(1, s * 2) }}>
      <div style={{ ...liquidGlass(999), padding: "30px 46px", display: "flex", alignItems: "baseline", gap: 14, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

export const Ahu26: React.FC<{ frame: number }> = ({ frame }) => {
  const cardIn = springAt(frame, 18, SPRING.smooth);
  const split = 210; // the card melts into two drops
  const cardOut = ease.inOut(progress(frame, split - 6, split + 22));
  const lensT = progress(frame, 120, 200);
  const lensX = CARD.w * lerp(0.18, 0.62, ease.inOut(lensT));
  const lensK = Math.min(springAt(frame, 118, SPRING.bouncy), 1 - ease.in(progress(frame, 196, 212)));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Bg frame={frame} />
      {/* thesis */}
      <div style={{ position: "absolute", left: 100, right: 100, top: 220, ...blurOut(frame, 380) }}>
        <div style={{ ...liquidGlass(999), display: "inline-flex", padding: "12px 26px", fontFamily: `${GEIST_MONO}, monospace`, fontSize: 26, letterSpacing: "0.1em", color: P.main, ...blurIn(frame, 4) }}>ФАКТ № 01</div>
        <Words
          text={frame < split ? "Сколько татар в\u00a0России?" : "И где они живут?"}
          frame={frame}
          at={frame < split ? 10 : split + 10}
          size={92}
          style={{ marginTop: 28 }}
          render={(w, t) => <span style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 92, letterSpacing: "-0.045em", lineHeight: 1.02, color: "#0E2A21", opacity: t, filter: t < 1 ? `blur(${(1 - t) * 16}px)` : undefined, transform: `translateY(${(1 - t) * 20}px)`, display: "inline-block" }}>{w}</span>}
        />
      </div>
      {/* the glass card with the number */}
      {cardOut < 1 && (
        <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, ...liquidGlass(72), overflow: "hidden", opacity: Math.min(1, cardIn) * (1 - cardOut), transform: `translateY(${(1 - cardIn) * 60}px) scale(${lerp(0.94, 1, Math.min(1, cardIn)) * (1 - cardOut * 0.25)}, ${lerp(0.94, 1, Math.min(1, cardIn)) * (1 - cardOut * 0.55)})`, filter: cardOut > 0 ? `blur(${cardOut * 10}px)` : undefined }}>
          <CardInner frame={frame} />
          <Sweep frame={frame} at={60} />
          {lensK > 0 && <Lens frame={frame} cx={lensX} cy={CARD.h * 0.43} r={130} k={lensK} />}
        </div>
      )}
      {/* drops */}
      <Drop frame={frame} at={split + 8} x={540} y={600} dx={-150}>
        <span style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: 96, letterSpacing: "-0.05em", color: P.main }}>2,1</span>
        <span style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 500, fontSize: 38, color: rgba(P.main, 0.75) }}>млн · Татарстан</span>
      </Drop>
      <Drop frame={frame} at={split + 18} x={540} y={800} dx={150}>
        <span style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: 96, letterSpacing: "-0.05em", color: "#7A5A12" }}>2,6</span>
        <span style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 500, fontSize: 38, color: "rgba(122,90,18,0.8)" }}>млн · другие регионы</span>
      </Drop>
      <Host frame={frame} host="ahu" keys={[{ at: 0, e: "explaining" }, { at: 130, e: "point-up" }, { at: split, e: "present-left" }, { at: 330, e: "proud" }]} />
      <Caption
        frame={frame}
        words={frame < split ? say(30, "Четыре и семь десятых миллиона") : say(split + 30, "Больше половины за пределами Татарстана", 11)}
        y={1150}
        font={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 40, letterSpacing: "-0.02em" }}
        box={{ ...liquidGlass(999), padding: "18px 34px", maxWidth: 900, flexWrap: "wrap", justifyContent: "center" }}
        word={(a, s) => ({ color: a ? P.vivid : s ? "#0E2A21" : "rgba(14,42,33,0.35)", transform: a ? "scale(1.06)" : undefined, display: "inline-block" })}
      />
    </AbsoluteFill>
  );
};
