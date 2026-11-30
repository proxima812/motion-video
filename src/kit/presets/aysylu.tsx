import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont as loadYeseva } from "@remotion/google-fonts/YesevaOne";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { SPRING, ease, lerp, progress, springAt } from "../../stage/motion";
import { INTER, Sparkles } from "../../cover/CoverLab";
import { INK } from "../design";
import { QUAD_FIT } from "../quadFit";
import { makeTitle, plate, rgba, tint } from "./shared";
import type { HostPreset, Palette } from "./types";

// Aysylu - «стилистка». Black blazer, cat-eye sunglasses, a gold tulip brooch. A fashion-magazine look:
// a studio backdrop with a soft spotlight and a giant outlined monogram, a Didone masthead (Yeseva One),
// Cormorant italic accents, color swatches on a fan, price tags on a string, camera flashes.
// Motion: confident and sharp - things glide in behind a horizontal mask (a catwalk), scenes cut on a camera flash.
// Telling: a look -> the detail -> a punchline. Elements: Masthead, Swatch, SwatchFan, Tag, Caption, Flash, LookFrame.

const EXT = ["latin", "latin-ext", "cyrillic", "cyrillic-ext"] as ("latin" | "latin-ext" | "cyrillic" | "cyrillic-ext")[];
/** Didone display (masthead): Bashkir / Tatar letters (һ ҙ ҫ ҡ ә) live in cyrillic-ext */
export const DIDONE = loadYeseva("normal", { weights: ["400"], subsets: EXT }).fontFamily;
/** italic accents */
export const ITALIC = loadCormorant("italic", { weights: ["600", "700"], subsets: EXT }).fontFamily;
loadInter("normal", { weights: ["500", "800"], subsets: ["cyrillic-ext"] });

export const AYSYLU_PALETTES: readonly Palette[] = [
  { name: "fuchsia", main: "#8C1453", vivid: "#D62A7E", glow: "#F4B3D2", pale: "#FDF0F6", plate: plate("#E0478F", "#8C1453"), gray: "#EEDCE5", muted: "#8E7482" },
  { name: "cherry", main: "#8A1525", vivid: "#D9283F", glow: "#F6B5BD", pale: "#FDF0F1", plate: plate("#E24A5C", "#8A1525"), gray: "#EFDDE0", muted: "#8F7478" },
  { name: "noir", main: "#1F1D24", vivid: "#5A5566", glow: "#D3CFDB", pale: "#F4F3F6", plate: plate("#4A4655", "#1F1D24"), gray: "#E2E0E6", muted: "#77737F" },
];

const SPR = { stiffness: 170, damping: 24 };
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Words glide in from the left behind a mask (a catwalk); key words in Cormorant italic, bigger, in the vivid color */
const Title = makeTitle(SPR, 3, (t, i, key, pal) => {
  const k = clamp01(t);
  return {
    clipPath: `inset(-25% ${(1 - k) * 100}% -30% -6%)`,
    transform: `translateX(${(1 - k) * -0.45}em)`,
    opacity: t > 0 ? 1 : 0,
    ...(key ? { fontFamily: ITALIC, fontStyle: "italic", fontWeight: 700, fontSize: "1.2em", lineHeight: 0.9, letterSpacing: "-0.01em", color: pal.vivid } : null),
  };
});

/** Studio backdrop: a soft spotlight that sways, a giant outlined Didone monogram, a light leak, flash glints */
const Bg: React.FC<{ pal: Palette }> = ({ pal }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 110);
  const leak = ((frame * 1.4) % 2600) - 1300;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 55% at ${50 + sway * 7}% 32%, #FFFFFF 0%, ${pal.pale} 58%, ${tint(pal.glow, 0.6)} 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -170, top: 60, fontFamily: DIDONE, fontSize: 1700, lineHeight: 1, color: "transparent", WebkitTextStroke: `3px ${rgba(pal.vivid, 0.11)}`, transform: `translateY(${sway * 16}px)` }}>А</div>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 60%, ${rgba(pal.main, 0.07)} 100%)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(112deg, transparent 38%, rgba(255,255,255,0.55) 47%, transparent 56%)", transform: `translateX(${leak}px)` }} />
      {[[150, 520, 34, 0], [940, 380, 26, 70], [900, 1080, 30, 140], [130, 1180, 22, 210]].map(([x, y, s, ph], i) => {
        const c = (frame + ph) % 280; // a flash every 280 frames per glint
        const o = c < 16 ? Math.sin((c / 16) * Math.PI) : 0;
        return (
          <AbsoluteFill key={i} style={{ opacity: 0.15 + 0.75 * o }}>
            <Sparkles color={i % 2 ? pal.vivid : "#C9A24A"} items={[[x, y, s * (1 + 0.5 * o)]]} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───────── motion ───────── */

const enter = (frame: number, at: number, i = 0): React.CSSProperties => {
  const k = clamp01(springAt(frame, at + i * 3, SPR));
  return { opacity: k > 0 ? 1 : 0, clipPath: `inset(-12% ${(1 - k) * 100}% -12% -12%)`, transform: `translateX(${(1 - k) * -40}px)` };
};
const exit = (frame: number, at: number): React.CSSProperties => {
  const o = ease.in(progress(frame, at, at + 10));
  return o <= 0 ? {} : { clipPath: `inset(-12% -12% -12% ${o * 100}%)`, transform: `translateX(${o * 40}px)` };
};
/** enter at `at`, glide out at `out` */
const life = (frame: number, at: number, out?: number): React.CSSProperties => {
  const a = enter(frame, at);
  if (out == null || frame < out) return a;
  const b = exit(frame, out);
  return { ...a, ...b, transform: `${a.transform ?? ""} ${b.transform ?? ""}` };
};

/* ───────── Elements ───────── */

/** A white camera flash over the whole frame at `at` (fades in 10 frames) with a glint at (x, y) */
export const Flash: React.FC<{ frame: number; at: number; x?: number; y?: number; strength?: number }> = ({ frame, at, x = 540, y = 700, strength = 0.85 }) => {
  const d = frame - at;
  if (d < 0 || d > 14) return null;
  const o = strength * (1 - ease.out(d / 14));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 30 }}>
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at ${(x / 1080) * 100}% ${(y / 1920) * 100}%, #FFFFFF 0%, rgba(255,255,255,0.75) 55%, rgba(255,255,255,0.4) 100%)`, opacity: o }} />
      <Sparkles color="#FFFFFF" items={[[x, y, 140 * (1 + d / 10)]]} opacity={o} />
    </AbsoluteFill>
  );
};

/** Masthead: a brand / magazine name in the Didone, letters glide in one by one; a thin rule and a small-caps kicker over it */
export const Masthead: React.FC<{ frame: number; at: number; out?: number; pal: Palette; text: string; y: number; size?: number; kicker?: string; color?: string; spacing?: number }> = ({ frame, at, out, pal, text, y, size = 170, kicker, color = INK, spacing = 0.02 }) => {
  const rule = ease.out(progress(frame, at + 6, at + 30));
  const o = out != null ? 1 - ease.in(progress(frame, out, out + 10)) : 1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
      {kicker && (
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: size * 0.17, letterSpacing: "0.34em", color: pal.vivid, marginBottom: size * 0.12, marginRight: "-0.34em", ...enter(frame, at) }}>{kicker}</div>
      )}
      <div style={{ display: "flex", fontFamily: DIDONE, fontSize: size, lineHeight: 1, letterSpacing: `${spacing}em`, color, whiteSpace: "nowrap" }}>
        {[...text].map((ch, i) => {
          const k = clamp01(springAt(frame, at + i * 2, SPR));
          return (
            <span key={i} style={{ display: "inline-block", opacity: k, transform: `translateX(${(1 - k) * 60}px)`, filter: k < 0.98 ? `blur(${(1 - k) * 10}px)` : undefined }}>
              {ch === " " ? " " : ch}
            </span>
          );
        })}
      </div>
      <div style={{ width: size * 3.2, height: 3, marginTop: size * 0.14, background: INK, transformOrigin: "50% 50%", transform: `scaleX(${rule})` }} />
    </div>
  );
};

/** Small-caps editorial caption with a thin rule before it (АКСЕССУАР СЕЗОНА) */
export const Caption: React.FC<{ frame: number; at: number; out?: number; pal: Palette; text: string; y: number; x?: number; size?: number; color?: string }> = ({ frame, at, out, pal, text, y, x = 540, size = 34, color }) => (
  <div style={{ position: "absolute", left: x - 500, width: 1000, top: y, display: "flex", justifyContent: "center", ...life(frame, at, out) }}>
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.6, fontFamily: INTER, fontWeight: 800, fontSize: size, letterSpacing: "0.3em", lineHeight: 1, color: color ?? pal.main, whiteSpace: "nowrap" }}>
      <span style={{ width: size * 1.6, height: 3, background: pal.vivid }} />
      <span style={{ marginRight: "-0.3em" }}>{text}</span>
      <span style={{ width: size * 1.6, height: 3, background: pal.vivid }} />
    </div>
  </div>
);

/** A color card like a Pantone chip: the color block, then the name (Inter 800) and a code line (letter-spaced) */
export type SwatchItem = { color: string; name: string; code?: string; border?: boolean };
export const Swatch: React.FC<{ item: SwatchItem; w?: number; style?: React.CSSProperties }> = ({ item, w = 300, style }) => (
  <div style={{ width: w, background: "#fff", borderRadius: w * 0.05, padding: w * 0.045, paddingBottom: w * 0.1, boxShadow: "0 30px 60px -26px rgba(40,20,40,0.4)", boxSizing: "border-box", ...style }}>
    <div style={{ height: w * 0.95, borderRadius: w * 0.025, background: item.color, boxShadow: item.border ? "inset 0 0 0 3px #E6E2E8" : undefined }} />
    <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: w * 0.13, lineHeight: 1, color: INK, marginTop: w * 0.07, letterSpacing: "-0.02em" }}>{item.name}</div>
    {item.code && <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: w * 0.065, lineHeight: 1, color: "#8B8592", marginTop: w * 0.045, letterSpacing: "0.12em" }}>{item.code}</div>}
  </div>
);

/** A fan of swatches opening from one pivot (bottom center) at `at`: card i turns to its angle at at + i * stagger */
export const SwatchFan: React.FC<{ frame: number; at: number; out?: number; items: SwatchItem[]; x?: number; y: number; w?: number; spread?: number; stagger?: number }> = ({ frame, at, out, items, x = 540, y, w = 300, spread = 22, stagger = 6 }) => {
  const n = items.length;
  const o = out != null ? 1 - ease.in(progress(frame, out, out + 10)) : 1;
  const h = w * 1.45;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: h, opacity: o }}>
      {items.map((it, i) => {
        const k = springAt(frame, at + i * stagger, SPRING.smooth);
        const ang = (i - (n - 1) / 2) * spread * Math.min(1.1, k);
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: 0, transformOrigin: `50% ${h + w * 0.5}px`, transform: `rotate(${ang}deg) translateY(${(1 - Math.min(1, k)) * 120}px)`, opacity: Math.min(1, k * 2) }}>
            <Swatch item={it} w={w} />
          </div>
        );
      })}
    </div>
  );
};

/** A price / label tag hanging on a string from (x, y): swings in like a pendulum at `at`; text in the Didone, sub in small caps */
export const Tag: React.FC<{ frame: number; at: number; out?: number; pal: Palette; text: string; sub?: string; x: number; y: number; w?: number; rot?: number; string?: number }> = ({ frame, at, out, pal, text, sub, x, y, w = 420, rot = -6, string = 90 }) => {
  const d = frame - at;
  if (d < 0) return null;
  const k = clamp01(springAt(frame, at, SPR));
  const swing = Math.exp(-d / 30) * Math.sin(d / 5) * 14; // damped pendulum
  const o = out != null ? 1 - ease.in(progress(frame, out, out + 10)) : 1;
  const h = w * 0.5;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: string + h, transformOrigin: `${w / 2}px 0px`, transform: `rotate(${rot + swing}deg) translateY(${(1 - k) * -80}px)`, opacity: Math.min(1, k * 2) * o }}>
      <svg width={w} height={string + 24} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={`M${w / 2} 0 C ${w / 2 - 20} ${string * 0.4}, ${w / 2 + 16} ${string * 0.7}, ${w / 2} ${string + 18}`} stroke="#B89B5E" strokeWidth={3} fill="none" />
      </svg>
      <div style={{ position: "absolute", left: 0, top: string, width: w, height: h, background: pal.main, color: "#fff", clipPath: `polygon(${h * 0.32}px 0, 100% 0, 100% 100%, ${h * 0.32}px 100%, 0 50%)`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: h * 0.06, paddingLeft: h * 0.62, paddingRight: h * 0.16, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: h * 0.2, top: h / 2 - 9, width: 18, height: 18, borderRadius: "50%", background: "#fff", boxShadow: "inset 0 2px 3px rgba(0,0,0,0.3)" }} />
        <div style={{ fontFamily: DIDONE, fontSize: Math.min(h * 0.3, (w - h * 0.84) / (Math.max(4, text.length) * 0.6)), lineHeight: 1, letterSpacing: "0.01em", whiteSpace: "nowrap" }}>{text}</div>
        {sub && <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: h * 0.11, letterSpacing: "0.26em", lineHeight: 1, opacity: 0.85, whiteSpace: "nowrap" }}>{sub}</div>}
      </div>
    </div>
  );
};

/** An editorial photo frame: thin ink border, a number in the corner and an italic caption under it; children = the art */
export const LookFrame: React.FC<{ frame: number; at: number; out?: number; pal: Palette; x?: number; y: number; w?: number; h?: number; n?: string; caption?: string; captionAt?: number; children?: React.ReactNode }> = ({ frame, at, out, pal, x = 540, y, w = 620, h = 700, n, caption, captionAt, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, ...life(frame, at, out) }}>
    <div style={{ position: "relative", width: w, height: h, background: "#fff", boxShadow: `0 40px 70px -34px ${rgba(pal.main, 0.5)}`, border: `3px solid ${INK}`, overflow: "hidden" }}>
      {children}
      {n && <div style={{ position: "absolute", right: 22, top: 18, fontFamily: DIDONE, fontSize: 54, lineHeight: 1, color: pal.vivid }}>{n}</div>}
    </div>
    {caption && <div style={{ marginTop: 22, textAlign: "center", fontFamily: ITALIC, fontStyle: "italic", fontWeight: 700, fontSize: 66, lineHeight: 1, color: pal.main, ...enter(frame, captionAt ?? at + 20) }}>{caption}</div>}
  </div>
);

/* ───────── Preset ───────── */

const Showcase: React.FC<{ frame: number; pal: Palette }> = ({ frame, pal }) => (
  <AbsoluteFill>
    <Masthead frame={frame} at={10} pal={pal} text="Айһылыу" kicker="НОВЫЙ БРЕНД" y={200} size={150} />
    <Title text="стиль это *деталь*" frame={frame} at={70} pal={pal} top={560} size={92} />
    <SwatchFan frame={frame} at={120} y={760} w={250} items={[{ color: pal.vivid, name: "фуксия", code: "AYS 01" }, { color: "#FFFFFF", name: "белый", code: "AYS 02", border: true }, { color: INK, name: "черный", code: "AYS 03" }]} />
    <Tag frame={frame} at={220} pal={pal} text="бесценно" sub="ЛИМИТ" x={800} y={1080} w={360} />
    <Flash frame={frame} at={300} x={540} y={600} />
  </AbsoluteFill>
);

export const AYSYLU: HostPreset = {
  id: "aysylu",
  name: "Айсылу",
  role: "стилистка",
  palettes: AYSYLU_PALETTES,
  covers: [],
  tags: ["[confident]", "[playful]", "[delighted]", "[teasing]"],
  fit: QUAD_FIT.aysylu,
  motion: {
    spring: SPR,
    stagger: 3,
    enter,
    exit,
    // a flash cut: the new scene starts overexposed (brightness 1.9 -> 1) with a small settle 1.025 -> 1; the old one fades under it
    scene: (frame, [a, b]) => {
      const t = a === 0 ? 1 : progress(frame, a, a + 10);
      const out = ease.in(progress(frame, b, b + 10));
      if (frame < a) return { opacity: 0 };
      return { opacity: 1 - out, transform: `scale(${lerp(1.025, 1, ease.out(t))})`, filter: t < 1 ? `brightness(${lerp(1.9, 1, ease.out(t))})` : undefined };
    },
    scenePad: [0, 10],
    drift: 0.02,
    // relay reels: she glides in from the left like down a runway, a flash on arrival; glides out to the right
    host: {
      enter: (frame, at) => {
        const t = springAt(frame, at, SPR);
        const k = clamp01(t);
        return { opacity: Math.min(1, t * 2.5), transform: `translateX(${(1 - k) * -460}px)`, filter: k < 0.995 ? `brightness(${lerp(1.7, 1, k)})` : undefined };
      },
      exit: (frame, at) => {
        const o = ease.in(progress(frame, at, at + 12));
        return { opacity: 1 - o, transform: `translateX(${o * 460}px)` };
      },
    },
  },
  Title,
  Bg,
  Showcase,
};
