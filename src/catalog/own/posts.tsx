import React from "react";
import { AbsoluteFill, Img, interpolate } from "remotion";
import { INK, INTER, PARAGRAPH, WHITE } from "../../kit/design";
import { BORDER, HAIRLINE, MUTED_FG, RADIUS, SHADOW_XS } from "./ui";
import { SPRING, ease, lerp, progress, springAt } from "../../stage/motion";

// Ad-style graphics for reels (posts.design references, Nov 2026), light mode, 1080x1920:
// GlassTitle (giant word under frosted tinted glass), OrbitRing (avatars / objects on a tilted ring with depth of field),
// DealSheet (product card: photo carousel + bottom sheet with a discount price), OldFilm (1910s film-reel overlay).
// Every component takes `frame` and `at` (start frame); motion is seek-safe (springs sampled by frame).
// UI parts (sheet, badge, button, rims) follow the reui look (./ui.ts): thin borders, flat fills, shadow-xs.

const W = 1080;
const H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Deterministic 0..1 noise for a seed (same frame -> same value) */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Film grain tile (SVG turbulence), `seed` changes the pattern - pass a frame-based seed for living grain */
export const grain = (seed = 1, freq = 0.85) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
  )}")`;

/* ───────────────────────── GlassTitle ───────────────────────── */

export type GlassPane = { x: number; y: number; w: number; h: number; rot: number; tint: string; rim: string; from: [number, number] };

/** Default panes for 9:16: four corners, green / blue / peach / lilac (rim = darker edge of the tint) */
export const GLASS_PANES: GlassPane[] = [
  { x: -360, y: 0, w: 720, h: 900, rot: -32, tint: "#7DD3A8", rim: "#3FA877", from: [-600, -500] },
  { x: 680, y: -20, w: 720, h: 940, rot: 36, tint: "#86AEE8", rim: "#2C55B8", from: [600, -600] },
  { x: -380, y: 1040, w: 760, h: 920, rot: 22, tint: "#F4B27C", rim: "#D88A45", from: [-600, 600] },
  { x: 660, y: 1060, w: 760, h: 900, rot: -30, tint: "#CDB0EE", rim: "#9C7BD6", from: [600, 600] },
];

const Pane: React.FC<{ p: GlassPane; t: number; drift: number; blur: number; seed: number }> = ({ p, t, drift, blur, seed }) => {
  const dx = lerp(p.from[0], 0, t) + Math.sin(drift + p.rot) * 18;
  const dy = lerp(p.from[1], 0, t) + Math.cos(drift * 0.8 + p.rot) * 14;
  return (
    <div
      style={{
        position: "absolute",
        left: p.x,
        top: p.y,
        width: p.w,
        height: p.h,
        borderRadius: 150,
        transform: `translate(${dx}px, ${dy}px) rotate(${p.rot + Math.sin(drift * 0.6 + p.x) * 1.5}deg)`,
        background: `linear-gradient(150deg, ${p.tint}F2 0%, ${p.tint}99 45%, rgba(255,255,255,0.35) 100%)`,
        backdropFilter: `blur(${blur}px) saturate(1.4)`,
        WebkitBackdropFilter: `blur(${blur}px) saturate(1.4)`,
        border: `${HAIRLINE}px solid ${p.rim}AA`,
        boxShadow: `inset 0 2px 0 rgba(255,255,255,0.7), inset 0 0 80px rgba(255,255,255,0.35)`,
        overflow: "hidden",
        opacity: Math.min(1, t * 1.4),
      }}
    >
      <div style={{ position: "absolute", inset: 0, backgroundImage: grain(seed), mixBlendMode: "overlay", opacity: 0.55 }} />
    </div>
  );
};

/**
 * Giant word on white; frosted tinted glass panes slide in from the corners and blur the letters behind them.
 * text = one short word (auto-sized to the width), sub = small line under it (brand / caption), panes = override the default four.
 */
export const GlassTitle: React.FC<{ frame: number; at?: number; text: string; sub?: React.ReactNode; size?: number; weight?: number; color?: string; panes?: GlassPane[]; blur?: number }> = ({
  frame,
  at = 0,
  text,
  sub,
  size,
  weight = 500,
  color = INK,
  panes = GLASS_PANES,
  blur = 26,
}) => {
  const f = frame - at;
  const fs = size ?? Math.min(420, 1000 / (0.66 * Math.max(3, text.length)));
  const word = springAt(frame, at, SPRING.smooth);
  const drift = f / 60;
  return (
    <AbsoluteFill style={{ background: WHITE, overflow: "hidden" }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: fs * 0.25 }}>
        <div style={{ display: "flex", fontFamily: `${INTER}, sans-serif`, fontWeight: weight, fontSize: fs, letterSpacing: "-0.045em", lineHeight: 1, color, whiteSpace: "nowrap" }}>
          {[...text].map((ch, i) => {
            const s = springAt(frame, at + i * 3, SPRING.smooth);
            return (
              <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - s) * fs * 0.35}px) scale(${lerp(1.12, 1, s)})`, filter: `blur(${Math.max(0, 1 - s) * 24}px)`, opacity: Math.min(1, s * 1.5) }}>
                {ch === " " ? " " : ch}
              </span>
            );
          })}
        </div>
        {sub && (
          <div style={{ ...PARAGRAPH, fontFamily: `${INTER}, sans-serif`, fontWeight: 500, fontSize: 56, letterSpacing: "-0.02em", lineHeight: 1, color, opacity: interpolate(f, [40, 60], [0, 1], clamp), transform: `translateY(${interpolate(f, [40, 70], [20, 0], { ...clamp, easing: ease.out })}px)` }}>
            {sub}
          </div>
        )}
      </AbsoluteFill>
      {word > 0 &&
        panes.map((p, i) => <Pane key={i} p={p} t={springAt(frame, at + 22 + i * 7, SPRING.soft)} drift={drift} blur={blur} seed={i + 3} />)}
    </AbsoluteFill>
  );
};

/* ───────────────────────── OrbitRing ───────────────────────── */

export type OrbitItem = { src?: string; emoji?: string; node?: React.ReactNode; bg?: string };

/** Blue-to-white sky gradient (accent on top, white at the bottom) - the stage of the avatar ring */
export const SkyBg: React.FC<{ accent?: string }> = ({ accent = "#4453D6" }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${accent} 0%, color-mix(in oklab, ${accent} 80%, #8f9bff) 35%, color-mix(in oklab, ${accent} 35%, white) 72%, #FFFFFF 100%)` }} />
);

/**
 * Items on a tilted ring around a center (text / logo), rotating, with depth of field:
 * the far side is small and soft, the near side big and soft, the sides sharp.
 * kind="avatar" = round photos with a white rim and glow (social proof, referrals, community);
 * kind="object" = free cut-outs / emoji with a soft drop shadow (topics, things around an idea).
 */
export const OrbitRing: React.FC<{
  frame: number;
  at?: number;
  items: OrbitItem[];
  kind?: "avatar" | "object";
  center?: React.ReactNode;
  cy?: number;
  radius?: number;
  tilt?: number;
  size?: number;
  speed?: number;
  dof?: number;
  phase?: number;
}> = ({ frame, at = 0, items, kind = "avatar", center, cy = H / 2, radius = 410, tilt = 1.35, size = 200, speed = 9, dof = 12, phase = 0 }) => {
  const f = frame - at;
  const open = springAt(frame, at, SPRING.soft);
  const c = springAt(frame, at + 14, SPRING.smooth);
  const rot = ((phase + (f > 0 ? f : 0) * (speed / 60) + (1 - Math.min(open, 1)) * -70) * Math.PI) / 180;
  const n = items.length;
  const placed = items.map((it, i) => {
    const th = (i / n) * Math.PI * 2 + rot - Math.PI / 2;
    const d = Math.sin(th); // -1 far (top) .. +1 near (bottom)
    const r = radius * open;
    return { it, i, x: W / 2 + r * Math.cos(th), y: cy + r * tilt * d, d, th };
  });
  const sorted = [...placed].sort((a, b) => a.d - b.d);
  // plain function (not a component): items keep their identity between frames, images never remount
  const item = (p: (typeof placed)[number]) => {
    const pop = springAt(frame, at + 4 + p.i * 3, SPRING.bouncy);
    const sc = (1 + 0.22 * p.d) * Math.max(0, pop);
    const b = dof * Math.pow(Math.abs(p.d), 1.8) * (p.d < 0 ? 0.45 : 1) + Math.max(0, 1 - pop) * 16;
    const s = size;
    const lean = kind === "object" ? Math.cos(p.th) * 14 : 0;
    const body =
      kind === "avatar" ? (
        <div style={{ width: s, height: s, borderRadius: "50%", overflow: "hidden", border: `${Math.max(HAIRLINE, s * 0.02)}px solid rgba(255,255,255,0.92)`, boxShadow: "0 0 24px 2px rgba(255,255,255,0.35), 0 6px 16px rgba(20,20,60,0.12)", background: p.it.bg ?? "#E8EAFB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: s * 0.55 }}>
          {p.it.src ? <Img src={p.it.src} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (p.it.node ?? p.it.emoji)}
        </div>
      ) : (
        <div style={{ width: s, height: s, display: "flex", alignItems: "center", justifyContent: "center", fontSize: s * 0.78, lineHeight: 1, filter: "drop-shadow(0 14px 18px rgba(40,30,20,0.22))" }}>
          {p.it.src ? <Img src={p.it.src} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : (p.it.node ?? p.it.emoji)}
        </div>
      );
    return (
      <div key={p.i} style={{ position: "absolute", left: p.x - s / 2, top: p.y - s / 2, width: s, height: s, transform: `scale(${sc}) rotate(${lean}deg)`, filter: b > 0.3 ? `blur(${b}px)` : undefined, opacity: Math.min(1, pop * 1.6) }}>{body}</div>
    );
  };
  return (
    <AbsoluteFill>
      {sorted.filter((p) => p.d < 0).map(item)}
      {center && (
        <div style={{ position: "absolute", left: 0, right: 0, top: cy, transform: `translateY(-50%) scale(${lerp(0.9, 1, Math.min(c, 1))})`, display: "flex", justifyContent: "center", filter: `blur(${Math.max(0, 1 - c) * 18}px)`, opacity: Math.min(1, c * 1.4) }}>{center}</div>
      )}
      {sorted.filter((p) => p.d >= 0).map(item)}
    </AbsoluteFill>
  );
};

/** Center caption for OrbitRing on SkyBg: white Inter, tight tracking */
export const OrbitCaption: React.FC<{ size?: number; color?: string; children: React.ReactNode }> = ({ size = 110, color = WHITE, children }) => (
  <div style={{ fontFamily: `${INTER}, sans-serif`, fontWeight: 500, fontSize: size, letterSpacing: "-0.045em", lineHeight: 1, color, textAlign: "center", whiteSpace: "nowrap" }}>{children}</div>
);

/* ───────────────────────── DealSheet ───────────────────────── */

const money = (n: number, cur: string) => `${Math.round(n).toLocaleString("ru-RU").replace(/,/g, " ")}${cur.length > 1 || cur === "₽" ? " " : ""}${cur}`;

/**
 * Product card as a phone UI, full frame: photo carousel on top (pill with page dots), a white bottom sheet slides up
 * with the title and the price; the price counts down from the old one, the old price gets struck, the discount badge pops.
 * slides = images (src) or nodes; per = frames per slide; cur = currency sign; was = old price (optional); cta = button label.
 */
export const DealSheet: React.FC<{
  frame: number;
  at?: number;
  slides: (string | React.ReactNode)[];
  title: string;
  price: number;
  was?: number;
  cur?: string;
  wasLabel?: string;
  offLabel?: string;
  cta?: string;
  accent?: string;
  photoBg?: string;
  per?: number;
  sheetTop?: number;
}> = ({ frame, at = 0, slides, title, price, was, cur = "₽", wasLabel = "было", offLabel = "скидка", cta, accent = INK, photoBg = "#DDE8EF", per = 70, sheetTop = 1040 }) => {
  const f = frame - at;
  const n = slides.length;
  // carousel: hold `per` frames, then glide to the next slide
  const step = Math.max(0, f - 30) / per;
  const idx = Math.min(n - 1, Math.floor(step));
  const glide = idx >= n - 1 ? 0 : ease.inOut(progress(step - idx, 0.72, 1));
  const pos = idx + glide;
  const sheet = springAt(frame, at + 10, SPRING.smooth);
  const priceT = ease.outExpo(progress(f, 50, 110));
  const shown = was ? lerp(was, price, priceT) : price;
  const strike = ease.out(progress(f, 100, 125));
  const badge = springAt(frame, at + 118, SPRING.bouncy);
  const btn = springAt(frame, at + 140, SPRING.smooth);
  const off = was ? Math.round((1 - price / was) * 100) : 0;
  const zoom = 1.06 - 0.06 * ease.out(progress(f, 0, 90));
  return (
    <AbsoluteFill style={{ background: photoBg, overflow: "hidden" }}>
      {/* photos */}
      <div style={{ position: "absolute", left: 0, top: 0, width: W * n, height: sheetTop + 90, display: "flex", transform: `translateX(${-pos * W}px)` }}>
        {slides.map((s, i) => (
          <div key={i} style={{ width: W, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {typeof s === "string" ? <Img src={s} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} /> : <div style={{ transform: `scale(${zoom})` }}>{s}</div>}
          </div>
        ))}
      </div>
      {/* page dots */}
      <div style={{ position: "absolute", top: sheetTop - 150, left: "50%", transform: "translateX(-50%)", padding: "22px 30px", borderRadius: 60, background: "rgba(60, 60, 67, 0.55)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", display: "flex", gap: 20, alignItems: "center", opacity: interpolate(f, [6, 24], [0, 1], clamp) }}>
        {slides.map((_, i) => {
          const on = Math.max(0, 1 - Math.abs(pos - i));
          return <div key={i} style={{ width: 26 + on * 26, height: 26, borderRadius: 13, background: `rgba(255,255,255,${0.45 + on * 0.55})` }} />;
        })}
      </div>
      {/* sheet */}
      <div style={{ position: "absolute", left: 0, right: 0, top: sheetTop, bottom: 0, background: WHITE, borderRadius: `${RADIUS.card * 2}px ${RADIUS.card * 2}px 0 0`, borderTop: BORDER, boxShadow: SHADOW_XS, transform: `translateY(${(1 - sheet) * (H - sheetTop)}px)`, padding: "110px 90px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 44 }}>
        <div style={{ fontFamily: `${INTER}, sans-serif`, fontWeight: 400, fontSize: 92, letterSpacing: "-0.035em", lineHeight: 1.04, color: INK, opacity: interpolate(f, [22, 40], [0, 1], clamp), transform: `translateY(${interpolate(f, [22, 50], [30, 0], { ...clamp, easing: ease.out })}px)` }}>{title}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 28, fontFamily: `${INTER}, sans-serif`, fontSize: 58, letterSpacing: "-0.02em", lineHeight: 1, opacity: interpolate(f, [36, 52], [0, 1], clamp), fontVariantNumeric: "tabular-nums" }}>
          <span style={{ color: INK, fontWeight: 500 }}>{money(shown, cur)}</span>
          {was && (
            <span style={{ color: MUTED_FG, position: "relative" }}>
              {wasLabel}{" "}
              <span style={{ position: "relative" }}>
                {money(was, cur)}
                <span style={{ position: "absolute", left: -4, top: "52%", height: 3, borderRadius: 2, width: `calc(${strike * 100}% + 8px)`, background: MUTED_FG }} />
              </span>
            </span>
          )}
        </div>
        {was && (
          <div style={{ alignSelf: "flex-start", fontFamily: `${INTER}, sans-serif`, fontWeight: 500, fontSize: 44, lineHeight: 1, padding: "20px 26px", borderRadius: RADIUS.full, background: accent, border: `${HAIRLINE}px solid ${accent}`, color: WHITE, transform: `scale(${Math.max(0, badge)}) rotate(${(1 - Math.min(badge, 1)) * -12}deg)`, transformOrigin: "left center" }}>
            {offLabel} {off}%
          </div>
        )}
        {cta && (
          <div style={{ marginTop: "auto", height: 150, borderRadius: RADIUS.card, background: INK, color: WHITE, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: `${INTER}, sans-serif`, fontWeight: 500, fontSize: 52, letterSpacing: "-0.02em", opacity: Math.min(1, btn * 1.3), transform: `translateY(${(1 - btn) * 60}px)` }}>
            {cta}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** Big emoji "product photo" for DealSheet slides when there is no real photo */
export const EmojiShot: React.FC<{ emoji: string; size?: number }> = ({ emoji, size = 520 }) => (
  <div style={{ fontSize: size, lineHeight: 1, filter: "drop-shadow(0 20px 24px rgba(30, 40, 60, 0.16))" }}>{emoji}</div>
);

/* ───────────────────────── OldFilm ───────────────────────── */

/**
 * 1910s film-reel look over any scene: sepia, exposure flicker, gate weave, living grain, dust and scratches,
 * soft rounded gate vignette. strength 0..1 (fade it in/out for a "memory" moment).
 */
export const OldFilm: React.FC<{ frame: number; strength?: number; sepia?: number; children: React.ReactNode }> = ({ frame, strength = 1, sepia = 0.55, children }) => {
  const k = strength;
  const tick = Math.floor(frame / 2); // film runs at ~30 "projected" fps
  const flick = 1 + (rand(tick) - 0.5) * 0.09 * k;
  const wx = (rand(tick + 11) - 0.5) * 3 * k;
  const wy = (rand(tick + 23) - 0.5) * 5 * k + (rand(Math.floor(frame / 40)) > 0.93 ? -6 * k : 0);
  const scratches = Array.from({ length: 3 }, (_, i) => ({ on: rand(tick * 3 + i) > 0.6, x: rand(tick * 7 + i) * W, o: 0.15 + rand(tick + i * 5) * 0.35 }));
  const dust = Array.from({ length: 7 }, (_, i) => ({ on: rand(tick * 5 + i * 13) > 0.72, x: rand(tick * 9 + i) * W, y: rand(tick * 4 + i * 3) * H, r: 2 + rand(tick + i * 17) * 7 }));
  return (
    <AbsoluteFill style={{ background: "#F3EBDD", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${wx}px, ${wy}px)`, filter: `sepia(${sepia * k}) contrast(${1 + 0.12 * k}) brightness(${flick}) saturate(${1 - 0.25 * k})` }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ backgroundImage: grain(tick % 12, 0.95), backgroundSize: "360px 360px", mixBlendMode: "multiply", opacity: 0.32 * k }} />
      {scratches.map((s, i) => s.on && <div key={`s${i}`} style={{ position: "absolute", left: s.x, top: 0, bottom: 0, width: 2, background: `rgba(60, 45, 30, ${s.o * k})` }} />)}
      {dust.map((d, i) => d.on && <div key={`d${i}`} style={{ position: "absolute", left: d.x, top: d.y, width: d.r, height: d.r * (0.6 + rand(i) * 1.4), borderRadius: "50%", background: `rgba(40, 30, 20, ${0.5 * k})` }} />)}
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${220 * k}px ${40 * k}px rgba(70, 50, 25, ${0.55 * k})`, borderRadius: 60 * k }} />
    </AbsoluteFill>
  );
};
