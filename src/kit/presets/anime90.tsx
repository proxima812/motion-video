import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import type { Emotion } from "../TatAvatar";
import { SPRING, springAt } from "../../stage/motion";
import { makeTitle } from "./shared";
import { HEADING, INK } from "../design";
import type { Palette } from "./types";

const poses = [
  "neutral", "pensive", "dreamy", "displeased", "surprised", "waving",
  "inspired", "explaining", "delighted", "skeptical", "thinking", "soft-smile",
  "laughing", "puzzled", "disappointed", "smile-up", "point-up", "point-down",
  "present-left", "point-right", "shrug", "hand-on-heart", "stop", "shush",
  "clapping", "thumbs-up", "arms-crossed", "facepalm", "heart-hands", "victory",
  "listening", "wink", "embarrassed", "anxious", "scared", "relieved",
  "proud", "touched", "annoyed", "air-kiss", "holding-laugh", "fake-cry",
  "eye-roll", "puffed-cheeks", "whisper", "yawn", "disgust", "curious",
  "bored", "determined", "suspicious", "grateful", "hurt", "impatient",
  "flustered", "heart-eyes", "envious", "panicked", "sleepy", "gloating",
] as const satisfies readonly Emotion[];

/** hosts with the illustrated anime90 sprite set (public/anime90/<host>/) */
export type AnimeHost = "ahu" | "alicja" | "kamilya";

export const anime90Sprite = (host: AnimeHost, emotion: Emotion) => {
  const index = poses.findIndex((pose) => pose === emotion);
  const number = String(Math.max(0, index)).padStart(2, "0");
  return staticFile(`anime90/${host}/${number}.png`);
};

const palettes: Record<AnimeHost, Pick<Palette, "main" | "vivid" | "glow" | "pale">> = {
  ahu: { main: "#1f483b", vivid: "#d2ad55", glow: "#90be9e", pale: "#eaf4d9" },
  alicja: { main: "#6e352c", vivid: "#f19664", glow: "#efb07c", pale: "#fff0cc" },
  kamilya: { main: "#63263c", vivid: "#eb8b9c", glow: "#e5a5ae", pale: "#f9e0d9" },
};

export const anime90Palette = (host: AnimeHost): Palette => ({
  name: "anime90",
  ...palettes[host],
  plate: "#fff9ea",
  gray: "#ede3d7",
  muted: "#685b62",
});

const Title = makeTitle(SPRING.bouncy, 4, (t, i, key, pal) => {
  const step = Math.floor(Math.min(t, 1) * 5) / 5;
  return {
    opacity: step > 0 ? 1 : 0,
    transform: `translateY(${(1 - step) * 40}px) rotate(${key ? (i % 2 ? 3 : -3) : 0}deg)`,
    fontWeight: 900,
    color: key ? pal.vivid : "#fff9ea",
    WebkitTextStroke: `5px ${pal.main}`,
    paintOrder: "stroke fill",
    textShadow: `5px 7px 0 ${pal.main}`,
  };
});

const Bg: React.FC<{ pal: Palette }> = ({ pal }) => (
  <AbsoluteFill style={{
    backgroundColor: pal.pale,
    backgroundImage: `repeating-conic-gradient(from -6deg at 50% 60%, transparent 0deg 11deg, ${pal.glow}66 12deg 13deg, transparent 14deg 20deg), radial-gradient(ellipse at 50% 58%, #fff9ea, ${pal.pale} 62%, ${pal.glow})`,
  }}>
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(${pal.main}24 1px, transparent 1.5px)`, backgroundSize: "7px 7px" }} />
  </AbsoluteFill>
);

export const ANIME90 = { Title, Bg };

/* ───────── Comic page (anime90): hand-drawn panels, balloons, bursts, doodles ─────────
 * Looks drawn by hand: lines "boil" (an SVG displacement re-seeded every 6 frames, <Sketch>), motion is stepped
 * "on threes" (onThrees) like cel animation, ink = pal.main, paper = pal.plate, hard offset ink shadows. */

/** Cel-animation timing: the frame held for 3 frames (20 drawings a second) */
export const onThrees = (frame: number) => frame - (frame % 3);
const pop = (frame: number, at: number) => springAt(onThrees(frame), at, SPRING.bouncy);

/** Boiling hand-drawn lines over everything inside (text included) */
export const Sketch: React.FC<{ frame: number; amount?: number; children: React.ReactNode }> = ({ frame, amount = 4, children }) => {
  const id = `boil-${amount}`;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={Math.floor(frame / 6) % 9} />
          <feDisplacementMap in="SourceGraphic" scale={amount} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: `url(#${id})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const INKW = 7;
const inkShadow = (pal: Palette, d = 12) => `${d}px ${d}px 0 ${pal.main}`;
const LETTER: React.CSSProperties = { fontFamily: HEADING.fontFamily, fontWeight: 900, letterSpacing: "-0.02em", lineHeight: 1, textTransform: "uppercase" };

/** Comic panel: ink frame, paper, halftone corner; slams in from a side (or pops) on threes */
export const ComicPanel: React.FC<{ frame: number; at: number; pal: Palette; x: number; y: number; w: number; h: number; rot?: number; from?: "left" | "right" | "top" | "pop"; tone?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ frame, at, pal, x, y, w, h, rot = 0, from = "pop", tone, children, style }) => {
  const t = pop(frame, at);
  if (onThrees(frame) < at) return null;
  const off = 1 - Math.min(t, 1.2);
  const move = from === "left" ? `translateX(${off * -1100}px)` : from === "right" ? `translateX(${off * 1100}px)` : from === "top" ? `translateY(${off * -900}px)` : `scale(${0.6 + 0.4 * t})`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `${move} rotate(${rot}deg)`, ...style }}>
      <div style={{ position: "absolute", inset: 0, background: pal.plate, border: `${INKW}px solid ${pal.main}`, boxShadow: inkShadow(pal), overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${tone ?? pal.glow} 3px, transparent 3.5px)`, backgroundSize: "16px 16px", WebkitMaskImage: "linear-gradient(135deg, transparent 45%, #000 100%)", maskImage: "linear-gradient(135deg, transparent 45%, #000 100%)", opacity: 0.8 }} />
        {children}
      </div>
    </div>
  );
};

/** Narration caption box (gold, ink frame), pinned to a panel corner or placed freely */
export const Caption: React.FC<{ frame: number; at: number; pal: Palette; text: string; x: number; y: number; size?: number; rot?: number }> = ({ frame, at, pal, text, x, y, size = 40, rot = -2 }) => {
  const t = pop(frame, at);
  if (onThrees(frame) < at) return null;
  return (
    <div style={{ ...LETTER, position: "absolute", left: x, top: y, fontSize: size, color: INK, background: pal.vivid, border: `5px solid ${pal.main}`, boxShadow: inkShadow(pal, 7), padding: "14px 22px", whiteSpace: "nowrap", transform: `rotate(${rot}deg) scale(${Math.min(1, 0.5 + t * 0.5)})`, transformOrigin: "0 0", opacity: Math.min(1, t * 2) }}>
      {text}
    </div>
  );
};

/** Speech balloon: rounded oval with a tail toward (tx, ty) in balloon coordinates; text pops word by word */
export const Balloon: React.FC<{ frame: number; at: number; pal: Palette; x: number; y: number; w: number; h: number; tail: [number, number]; children: React.ReactNode; size?: number }> = ({ frame, at, pal, x, y, w, h, tail: [tx, ty], children, size = 64 }) => {
  const t = pop(frame, at);
  if (onThrees(frame) < at) return null;
  const cx = w / 2;
  const cy = h / 2;
  const bx = tx < cx ? cx - w * 0.16 : cx + w * 0.16;
  const by = ty > cy ? h - 6 : 6;
  const tailPath = `M ${bx - 46} ${by} Q ${(bx + tx) / 2} ${(by + ty) / 2} ${tx} ${ty} Q ${(bx + tx) / 2 + 26} ${(by + ty) / 2} ${bx + 46} ${by}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${0.3 + 0.7 * t})`, transformOrigin: `${tx}px ${ty}px`, opacity: Math.min(1, t * 2) }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={tailPath} fill={pal.plate} stroke={pal.main} strokeWidth={INKW} strokeLinejoin="round" transform="translate(10 10)" opacity={1} style={{ fill: pal.main }} />
        <ellipse cx={cx + 10} cy={cy + 10} rx={cx - 6} ry={cy - 6} fill={pal.main} />
        <path d={tailPath} fill={pal.plate} stroke={pal.main} strokeWidth={INKW} strokeLinejoin="round" />
        <ellipse cx={cx} cy={cy} rx={cx - 6} ry={cy - 6} fill={pal.plate} stroke={pal.main} strokeWidth={INKW} />
        <path d={`M ${bx - 40} ${by} L ${bx + 40} ${by}`} stroke={pal.plate} strokeWidth={INKW + 6} />
      </svg>
      <div style={{ ...LETTER, position: "absolute", inset: `${h * 0.14}px ${w * 0.13}px`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: size, color: INK }}>
        <div>{children}</div>
      </div>
    </div>
  );
};

const starPath = (n: number, r1: number, r2: number, seed: number) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? r2 * (0.8 + 0.25 * Math.abs(Math.sin(i * 7.3 + seed))) : r1 * (0.88 + 0.16 * Math.abs(Math.sin(i * 3.1 + seed)));
    const a = (i / (n * 2)) * Math.PI * 2;
    return `${i ? "L" : "M"} ${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ") + " Z";

/** Jagged explosion burst with a shout inside (СЕМЬЯ); shakes for a moment after it lands */
export const Burst: React.FC<{ frame: number; at: number; pal: Palette; text: string; cx: number; cy: number; r: number; size?: number; rot?: number; color?: string }> = ({ frame, at, pal, text, cx, cy, r, size = 120, rot = -6, color }) => {
  const t = pop(frame, at);
  if (onThrees(frame) < at) return null;
  const since = onThrees(frame) - at;
  const jit = since < 18 ? Math.sin(since * 2.1) * (18 - since) * 0.6 : 0;
  return (
    <div style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, transform: `translate(${jit}px, ${-jit * 0.6}px) rotate(${rot}deg) scale(${0.2 + 0.8 * t})` }}>
      <svg width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={starPath(14, r, r * 0.66, 1)} transform="translate(12 12)" fill={pal.main} />
        <path d={starPath(14, r, r * 0.66, 1)} fill={color ?? pal.vivid} stroke={pal.main} strokeWidth={INKW} strokeLinejoin="round" />
        <path d={starPath(12, r * 0.66, r * 0.5, 4)} fill={pal.plate} />
      </svg>
      <div style={{ ...LETTER, position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", whiteSpace: "pre-line", fontSize: size, color: "#fff9ea", WebkitTextStroke: `6px ${pal.main}`, paintOrder: "stroke fill", textShadow: `6px 7px 0 ${pal.main}` }}>{text}</div>
    </div>
  );
};

/** Manga focus lines toward (cx, cy), redrawn every 6 frames */
export const SpeedLines: React.FC<{ frame: number; at: number; pal: Palette; cx?: number; cy?: number; inner?: number; count?: number; opacity?: number }> = ({ frame, at, pal, cx = 540, cy = 700, inner = 330, count = 46, opacity = 0.55 }) => {
  if (frame < at) return null;
  const s = Math.floor(frame / 6);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: opacity * Math.min(1, (frame - at) / 6) }}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + Math.sin(i * 12.9 + s) * 0.05;
        const r0 = inner * (1 + 0.35 * Math.abs(Math.sin(i * 5.7 + s * 1.3)));
        const wdt = 4 + 10 * Math.abs(Math.sin(i * 2.3 + s));
        const p = (r: number, d = 0) => `${cx + Math.cos(a + d) * r} ${cy + Math.sin(a + d) * r}`;
        return <path key={i} d={`M ${p(r0)} L ${p(1500, wdt / 1500)} L ${p(1500, -wdt / 1500)} Z`} fill={pal.main} />;
      })}
    </svg>
  );
};

/** Hand-drawn doodles that draw themselves in (stroke dash): heart, star, note, sparkle, globe, smile, pole (Sabantuy pole with a flag) */
export type DoodleKind = "heart" | "star" | "note" | "sparkle" | "globe" | "smile" | "pole";
const DOODLES: Record<DoodleKind, string> = {
  heart: "M50 86 C 20 64 6 46 14 28 C 22 12 44 14 50 32 C 56 14 78 12 86 28 C 94 46 80 64 50 86 Z",
  star: "M50 8 L61 38 L93 39 L67 58 L77 90 L50 71 L23 90 L33 58 L7 39 L39 38 Z",
  note: "M38 78 a12 10 0 1 1 -2 -10 L36 18 L80 10 L80 66 a12 10 0 1 1 -2 -10 L78 22 L38 30",
  sparkle: "M50 6 Q54 46 94 50 Q54 54 50 94 Q46 54 6 50 Q46 46 50 6 Z",
  globe: "M50 8 a42 42 0 1 0 0.1 0 Z M8 50 L92 50 M50 8 Q22 50 50 92 M50 8 Q78 50 50 92 M16 28 Q50 38 84 28 M16 72 Q50 62 84 72",
  smile: "M50 8 a42 42 0 1 0 0.1 0 Z M34 38 L34 46 M66 38 L66 46 M28 60 Q50 82 72 60",
  pole: "M40 96 L46 6 M46 8 Q66 14 84 8 Q74 20 86 32 Q66 36 45 30 M30 96 L62 96",
};
export const Doodle: React.FC<{ frame: number; at: number; pal: Palette; kind: DoodleKind; x: number; y: number; size: number; rot?: number; fill?: string; color?: string; draw?: number }> = ({ frame, at, pal, kind, x, y, size, rot = 0, fill, color, draw = 18 }) => {
  if (frame < at) return null;
  const p = Math.min(1, (onThrees(frame) - at) / draw);
  const bob = Math.sin((frame - at) / 14 + x) * 4;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2 + bob, transform: `rotate(${rot}deg)`, overflow: "visible" }}>
      <path d={DOODLES[kind]} pathLength={1} fill={fill && p >= 1 ? fill : "none"} stroke={color ?? pal.main} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

/** Comic lettering inside panels (Inter 900, paper fill, ink outline + offset); key = vivid fill */
export const Lettering: React.FC<{ frame: number; at: number; pal: Palette; text: string; size: number; x?: number; y: number; w?: number; key2?: boolean; rot?: number }> = ({ frame, at, pal, text, size, x = 0, y, w = 1080, key2, rot = 0 }) => {
  const t = pop(frame, at);
  if (onThrees(frame) < at) return null;
  return (
    <div style={{ ...LETTER, position: "absolute", left: x, top: y, width: w, textAlign: "center", fontSize: size, color: key2 ? pal.vivid : "#fff9ea", WebkitTextStroke: `${Math.max(4, size / 22)}px ${pal.main}`, paintOrder: "stroke fill", textShadow: `${size / 18}px ${size / 14}px 0 ${pal.main}`, transform: `rotate(${rot}deg) scale(${0.4 + 0.6 * Math.min(t, 1.15)})`, opacity: Math.min(1, t * 2) }}>
      {text}
    </div>
  );
};
