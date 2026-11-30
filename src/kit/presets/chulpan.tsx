import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { ease, lerp, progress, springAt } from "../../stage/motion";
import { INTER } from "../../cover/CoverLab";
import { INK } from "../design";
import { QUAD_FIT } from "../quadFit";
import { makeTitle, plate, rgba, tint } from "./shared";
import type { HostPreset, Palette } from "./types";

// Chulpan - «исследовательница». White shirt, glasses, curls. A research notebook: graph paper, pen lines that
// draw themselves, a highlighter, specimen cards with IPA, arrows from one word to another, a language tree.
// Motion: precise - lines draw, labels type in, things snap onto the grid with a tiny overshoot; scenes change
// behind a scan line (a scanner / photocopier). Telling: a question -> evidence (compare, measure) -> a discovery.
// Elements: LabNote, Marker, PenArrow, PenCircle, SoundSwap, Specimen, BranchTree.

/** monospace for labels, IPA (greek θ, latin ð ʁ ŋ) and Bashkir letters (cyrillic-ext) */
export const LAB_MONO = loadJetBrains("normal", { weights: ["400", "700"], subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext", "greek"] }).fontFamily;
loadInter("normal", { weights: ["400", "700", "800"], subsets: ["cyrillic-ext", "latin-ext"] });

export const CHULPAN_PALETTES: readonly Palette[] = [
  { name: "teal", main: "#0B5563", vivid: "#0E9AAE", glow: "#A6E2EA", pale: "#EBF8FA", plate: plate("#1AAFC2", "#0B5563"), gray: "#D7E8EC", muted: "#5F7C84" },
  { name: "slate", main: "#2C3E57", vivid: "#4D6E99", glow: "#C3D2E6", pale: "#F0F4F9", plate: plate("#5D7FAD", "#2C3E57"), gray: "#DCE3EC", muted: "#6A778A" },
  { name: "lagoon", main: "#0D5E58", vivid: "#16A595", glow: "#A9E7DE", pale: "#ECF9F7", plate: plate("#25B8A7", "#0D5E58"), gray: "#D6EAE7", muted: "#5E807B" },
];

const SPR = { stiffness: 200, damping: 22 };
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** pen stroke 0..1 over `len` frames */
const pen = (frame: number, at: number, len = 22) => ease.inOut(progress(frame, at, at + len));

/** Words type in left to right (a hard reveal like a typewriter); key words bold with a highlighter swept behind them */
const Title = makeTitle(
  SPR,
  4,
  (t, i, key, pal) => {
    const k = clamp01(t * 1.15);
    return {
      clipPath: `inset(-30% ${(1 - k) * 100}% -30% -12%)`,
      opacity: t > 0 ? 1 : 0,
      ...(key ? { fontWeight: 700, color: pal.main } : null),
    };
  },
  (t, i, key, pal) =>
    key ? <span style={{ position: "absolute", left: "-0.1em", right: "-0.1em", top: "22%", bottom: "2%", zIndex: -1, borderRadius: 8, background: tint(pal.glow, 0.9), transformOrigin: "0 50%", transform: `scaleX(${ease.out(clamp01((t - 0.55) / 0.45))}) skewX(-10deg)` }} /> : null,
);

// margin notes of the notebook: IPA and sound rules, very faint
const NOTES: [number, number, number, string, number][] = [
  [70, 240, 44, "[ð]", -6], [880, 330, 40, "[θ]", 5], [120, 1010, 38, "ч → с", -3], [860, 1160, 36, "с → һ", 4],
  [430, 120, 34, "[q]", 2], [930, 760, 34, "[ʁ]", -4], [60, 660, 32, "[æ]", 3], [700, 1290, 32, "[ŋ]", -2],
];

/** Notebook background: graph paper (fine 24 px + bold 120 px grid), a margin line, faint IPA notes drifting */
const Bg: React.FC<{ pal: Palette }> = ({ pal }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #FFFFFF 0%, ${pal.pale} 100%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${rgba(pal.vivid, 0.075)} 1.5px, transparent 1.5px), linear-gradient(90deg, ${rgba(pal.vivid, 0.075)} 1.5px, transparent 1.5px)`, backgroundSize: "24px 24px", backgroundPosition: "12px 0" }} />
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${rgba(pal.vivid, 0.14)} 2px, transparent 2px), linear-gradient(90deg, ${rgba(pal.vivid, 0.14)} 2px, transparent 2px)`, backgroundSize: "120px 120px", backgroundPosition: "12px 0" }} />
      <AbsoluteFill style={{ left: 1004, width: 3, background: rgba("#E5484D", 0.28) }} />
      {NOTES.map(([x, y, s, txt, r], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y + Math.sin((frame + i * 40) / 95) * 7, fontFamily: LAB_MONO, fontSize: s, lineHeight: 1, color: rgba(pal.main, 0.13), transform: `rotate(${r}deg)`, whiteSpace: "nowrap" }}>{txt}</div>
      ))}
      <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 40%, transparent 60%, ${rgba(pal.main, 0.07)} 100%)` }} />
    </AbsoluteFill>
  );
};

/* ───────── motion ───────── */

// snap onto the grid: a short rise with a tiny overshoot, revealed from the top
const enter = (frame: number, at: number, i = 0): React.CSSProperties => {
  const t = springAt(frame, at + i * 4, SPR);
  const k = clamp01(t);
  return { opacity: k > 0 ? 1 : 0, clipPath: `inset(-10% -10% ${(1 - k) * 100}% -10%)`, transform: `translateY(${(1 - t) * 14}px)` };
};
const exit = (frame: number, at: number): React.CSSProperties => {
  const o = ease.in(progress(frame, at, at + 8));
  return o <= 0 ? {} : { opacity: 1 - o, transform: `translateY(${-o * 10}px)` };
};
const life = (frame: number, at: number, out?: number): React.CSSProperties => {
  const a = enter(frame, at);
  if (out == null || frame < out) return a;
  const b = exit(frame, out);
  return { ...a, ...b, opacity: Number(a.opacity ?? 1) * Number(b.opacity ?? 1), transform: `${a.transform ?? ""} ${b.transform ?? ""}` };
};

/* ───────── Elements ───────── */

/** Monospace label that types in (cps chars per frame) with a blinking caret while typing */
export const LabNote: React.FC<{ frame: number; at: number; out?: number; text: string; x?: number; y: number; size?: number; color?: string; cpf?: number; align?: "left" | "center"; w?: number }> = ({ frame, at, out, text, x = 540, y, size = 40, color = INK, cpf = 0.7, align = "center", w = 900 }) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - at) * cpf)));
  if (frame < at) return null;
  const typing = n < text.length;
  const o = out != null ? 1 - ease.in(progress(frame, out, out + 8)) : 1;
  return (
    <div style={{ position: "absolute", left: align === "center" ? x - w / 2 : x, width: w, top: y, textAlign: align, fontFamily: LAB_MONO, fontWeight: 700, fontSize: size, lineHeight: 1.1, color, letterSpacing: "0.02em", whiteSpace: "pre", opacity: o }}>
      {text.slice(0, n)}
      <span style={{ opacity: typing || Math.floor(frame / 15) % 2 === 0 ? 1 : 0, color: tint(color.startsWith("#") && color.length === 7 ? color : "#251B3A", 0.6) }}>▍</span>
    </div>
  );
};

/** Highlighter sweep (left -> right) behind a box; put it before the text */
export const Marker: React.FC<{ frame: number; at: number; x: number; y: number; w: number; h: number; color: string; dur?: number; skew?: number }> = ({ frame, at, x, y, w, h, color, dur = 14, skew = -8 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 8, background: color, transformOrigin: "0 50%", transform: `scaleX(${ease.out(progress(frame, at, at + dur))}) skewX(${skew}deg)` }} />
);

/** Pen arrow from -> to with a bend (px of the curve's control point off the straight line), the head draws last */
export const PenArrow: React.FC<{ frame: number; at: number; from: [number, number]; to: [number, number]; bend?: number; color: string; width?: number; dur?: number }> = ({ frame, at, from, to, bend = 60, color, width = 6, dur = 20 }) => {
  const t = pen(frame, at, dur);
  const head = pen(frame, at + dur - 4, 8);
  if (t <= 0) return null;
  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const hs = 26;
  const h1 = [x2 - hs * Math.cos(ang - 0.5), y2 - hs * Math.sin(ang - 0.5)];
  const h2 = [x2 - hs * Math.cos(ang + 0.5), y2 - hs * Math.sin(ang + 0.5)];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <path d={`M${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
      <path d={`M${h1[0]} ${h1[1]} L${x2} ${y2} L${h2[0]} ${h2[1]}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - head} />
    </svg>
  );
};

/** A hand-drawn loop around a region (center x, y, size w x h): the pen goes round a little more than once */
export const PenCircle: React.FC<{ frame: number; at: number; x: number; y: number; w: number; h: number; color: string; width?: number; dur?: number; rot?: number }> = ({ frame, at, x, y, w, h, color, width = 6, dur = 22, rot = -6 }) => {
  const t = pen(frame, at, dur);
  if (t <= 0) return null;
  const rx = w / 2;
  const ry = h / 2;
  // a slightly open spiral: starts at 200deg, ends at 200 + 380deg with a small radius drift
  const pts = Array.from({ length: 49 }, (_, i) => {
    const a = ((200 + (i / 48) * 380) * Math.PI) / 180;
    const k = 1 + (i / 48) * 0.06;
    return `${(rx * k * Math.cos(a)).toFixed(1)} ${(ry * k * Math.sin(a)).toFixed(1)}`;
  });
  return (
    <svg width={w * 1.4} height={h * 1.4} viewBox={`${-w * 0.7} ${-h * 0.7} ${w * 1.4} ${h * 1.4}`} style={{ position: "absolute", left: x - w * 0.7, top: y - h * 0.7, overflow: "visible", transform: `rotate(${rot}deg)`, pointerEvents: "none" }}>
      <path d={`M${pts.join(" L")}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
    </svg>
  );
};

/** Two words with an arrow between them; the changed letters (mark = [start, end) in each word) get a highlighter and the
 *  vivid color. labels = small mono captions over the words (e.g. татарча / башҡортса). The second word types in at `swap`. */
export const SoundSwap: React.FC<{
  frame: number; at: number; swap: number; out?: number; pal: Palette; from: string; to: string;
  markFrom: [number, number]; markTo: [number, number]; labels?: [string, string]; y: number; size?: number;
}> = ({ frame, at, swap, out, pal, from, to, markFrom, markTo, labels, y, size = 110 }) => {
  const a = life(frame, at, out);
  const b = life(frame, swap, out);
  const word = (w: string, [s, e]: [number, number], hiAt: number) => (
    <span style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap" }}>
      {w.slice(0, s)}
      <span style={{ position: "relative", display: "inline-block", color: pal.main }}>
        <span style={{ position: "absolute", left: "-0.06em", right: "-0.06em", top: "16%", bottom: "0%", borderRadius: 10, background: tint(pal.glow, 0.95), zIndex: -1, transformOrigin: "0 50%", transform: `scaleX(${ease.out(progress(frame, hiAt, hiAt + 12))}) skewX(-8deg)` }} />
        {w.slice(s, e)}
      </span>
      {w.slice(e)}
    </span>
  );
  const lbl = (t: string, st: React.CSSProperties) => <div style={{ fontFamily: LAB_MONO, fontWeight: 700, fontSize: size * 0.26, letterSpacing: "0.08em", color: pal.vivid, marginBottom: size * 0.12, ...st }}>{t}</div>;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: y, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: size * 0.35, fontFamily: INTER, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: "-0.035em", color: INK, isolation: "isolate" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", ...a }}>
        {labels && lbl(labels[0], {})}
        {word(from, markFrom, at + 10)}
      </div>
      <svg width={size * 0.8} height={size * 0.5} viewBox="0 0 80 50" style={{ marginBottom: size * 0.18, flex: "none", opacity: frame >= swap - 14 ? 1 : 0 }}>
        <path d="M4 25 H66 M52 10 L68 25 L52 40" stroke={pal.vivid} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pen(frame, swap - 14, 12)} />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", ...b }}>
        {labels && lbl(labels[1], {})}
        {word(to, markTo, swap + 8)}
      </div>
    </div>
  );
};

/** A specimen card pinned to the page: mono header «ОБРАЗЕЦ № n», a big glyph, its IPA and an example with a key part */
export const Specimen: React.FC<{ frame: number; at: number; out?: number; pal: Palette; n: string; glyph: string; ipa: string; example?: [string, string, string]; x: number; y: number; w?: number; rot?: number }> = ({ frame, at, out, pal, n, glyph, ipa, example, x, y, w = 400, rot = -3 }) => {
  const t = springAt(frame, at, SPR);
  if (t <= 0) return null;
  const o = out != null ? 1 - ease.in(progress(frame, out, out + 8)) : 1;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, opacity: Math.min(1, t * 2) * o, transform: `translateY(${(1 - t) * 40}px) rotate(${rot * Math.min(1, t)}deg)` }}>
      <div style={{ position: "relative", background: "#fff", borderRadius: 18, padding: w * 0.08, paddingTop: w * 0.1, boxShadow: `0 30px 60px -28px ${rgba(pal.main, 0.5)}`, border: `2px solid ${pal.gray}` }}>
        <div style={{ position: "absolute", left: "50%", top: -16, width: 32, height: 32, marginLeft: -16, borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, #FF8A8A, #D93A3A)`, boxShadow: "0 6px 8px rgba(0,0,0,0.25)" }} />
        <div style={{ fontFamily: LAB_MONO, fontWeight: 700, fontSize: w * 0.06, letterSpacing: "0.14em", color: pal.muted }}>ОБРАЗЕЦ № {n}</div>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: w * 0.04 }}>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: w * 0.48, lineHeight: 1, color: pal.main }}>{glyph}</div>
          <div style={{ fontFamily: LAB_MONO, fontWeight: 700, fontSize: w * 0.16, lineHeight: 1, color: pal.vivid }}>{ipa}</div>
        </div>
        {example && (
          <div style={{ marginTop: w * 0.06, paddingTop: w * 0.05, borderTop: `2px dashed ${pal.gray}`, fontFamily: INTER, fontWeight: 700, fontSize: w * 0.12, lineHeight: 1, color: INK }}>
            {example[0]}
            <span style={{ color: pal.vivid, textDecoration: "underline", textDecorationThickness: 4, textUnderlineOffset: 6 }}>{example[1]}</span>
            {example[2]}
          </div>
        )}
      </div>
    </div>
  );
};

/** A small language tree: a root label, two-plus branches drawn by the pen, child labels that snap in; hi = highlighted kids */
export const BranchTree: React.FC<{ frame: number; at: number; out?: number; pal: Palette; root: string; kids: { label: string; at: number; hi?: boolean }[]; y: number; w?: number; size?: number; drop?: number }> = ({ frame, at, out, pal, root, kids, y, w = 820, size = 58, drop = 210 }) => {
  const o = out != null ? 1 - ease.in(progress(frame, out, out + 8)) : 1;
  const n = kids.length;
  const xs = kids.map((_, i) => (n === 1 ? 0.5 : i / (n - 1)) * w);
  const rootH = size * 1.9;
  return (
    <div style={{ position: "absolute", left: 540 - w / 2, top: y, width: w, height: rootH + drop + size * 2.2, opacity: o }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, display: "flex", justifyContent: "center", ...enter(frame, at) }}>
        <div style={{ fontFamily: LAB_MONO, fontWeight: 700, fontSize: size * 0.72, letterSpacing: "0.06em", color: "#fff", background: pal.main, borderRadius: 14, padding: `${size * 0.28}px ${size * 0.5}px`, lineHeight: 1 }}>{root}</div>
      </div>
      <svg width={w} height={drop} style={{ position: "absolute", left: 0, top: rootH, overflow: "visible" }}>
        {xs.map((x, i) => (
          <path key={i} d={`M${w / 2} 0 C ${w / 2} ${drop * 0.55}, ${x} ${drop * 0.45}, ${x} ${drop}`} stroke={kids[i].hi ? pal.vivid : pal.gray} strokeWidth={kids[i].hi ? 7 : 5} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pen(frame, kids[i].at - 18, 20)} />
        ))}
      </svg>
      {kids.map((k, i) => (
        <div key={i} style={{ position: "absolute", left: xs[i] - 260, width: 520, top: rootH + drop + 12, display: "flex", justifyContent: "center", ...enter(frame, k.at) }}>
          <div style={{ fontFamily: INTER, fontWeight: k.hi ? 800 : 500, fontSize: size, lineHeight: 1, color: k.hi ? pal.main : INK, background: k.hi ? "#fff" : "transparent", border: k.hi ? `4px solid ${pal.vivid}` : "none", borderRadius: 18, padding: k.hi ? `${size * 0.2}px ${size * 0.34}px` : 0, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{k.label}</div>
        </div>
      ))}
    </div>
  );
};

/* ───────── Preset ───────── */

const Showcase: React.FC<{ frame: number; pal: Palette }> = ({ frame, pal }) => (
  <AbsoluteFill>
    <Title text="слушай *разницу*" frame={frame} at={10} pal={pal} top={200} size={96} />
    <SoundSwap frame={frame} at={50} swap={100} pal={pal} from="чәй" to="сәй" markFrom={[0, 1]} markTo={[0, 1]} labels={["татарча", "башҡортса"]} y={420} size={120} />
    <Specimen frame={frame} at={170} pal={pal} n="07" glyph="ҙ" ipa="[ð]" example={["", "th", "is"]} x={320} y={720} w={360} />
    <Specimen frame={frame} at={200} pal={pal} n="08" glyph="ҫ" ipa="[θ]" example={["", "th", "ank"]} x={760} y={760} w={360} rot={4} />
    <PenCircle frame={frame} at={250} x={320} y={850} w={180} h={180} color={pal.vivid} />
    <LabNote frame={frame} at={300} text="вывод: звуки как th" y={1230} size={44} color={pal.main} />
  </AbsoluteFill>
);

export const CHULPAN: HostPreset = {
  id: "chulpan",
  name: "Чулпан",
  role: "исследовательница",
  palettes: CHULPAN_PALETTES,
  covers: [],
  tags: ["[thoughtful]", "[curious]", "[warm]", "[playful]"],
  fit: QUAD_FIT.chulpan,
  motion: {
    spring: SPR,
    stagger: 4,
    enter,
    exit,
    // scan wipe: one hard line runs top -> bottom in 18 frames; above it the new scene, below it what is left of the old one
    scene: (frame, [a, b]) => {
      const t = a === 0 ? 1 : ease.inOut(progress(frame, a - 2, a + 16));
      const out = ease.inOut(progress(frame, b - 2, b + 16));
      if (t <= 0 || out >= 1) return { opacity: 0 };
      return t < 1 || out > 0 ? { clipPath: `inset(${out > 0 ? out * 100 : -2}% -2% ${(1 - t) * 100}% -2%)` } : {};
    },
    scenePad: [2, 16],
    drift: 0.025,
    // relay reels: she is scanned in from the frame edge up (a hard line rises over her); scanned out downwards
    host: {
      enter: (frame, at) => {
        const k = ease.inOut(progress(frame, at - 4, at + 18));
        return { clipPath: `inset(${lerp(1920, 1180, k)}px -400px -40px -400px)`, filter: k < 1 ? `brightness(${lerp(1.35, 1, k)})` : undefined };
      },
      exit: (frame, at) => {
        const o = ease.inOut(progress(frame, at, at + 14));
        return { clipPath: `inset(${lerp(1180, 1920, o)}px -400px -40px -400px)` };
      },
    },
  },
  Title,
  Bg,
  Showcase,
};

/** precise spring of Chulpan's elements (for reel code) */
export const CHULPAN_SPRING = SPR;
