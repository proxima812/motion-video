import React from "react";
import { AbsoluteFill, Img } from "remotion";
import { PaperTexture } from "@paper-design/shaders-react";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import type { SpeechProps } from "../TatAvatar";
import { ease, lerp, progress } from "../../stage/motion";
import type { HostId } from "../quadFit";
import { GEIST, GEIST_MONO, Host, onTwos, posePhoto, rand, rgba, say, ShaderGate } from "./shared";

// Alicja - подруга, style 2026 «Scrapbook». World: her memory album - real paper (shader), polaroids that develop,
// washi tape, cut-paper letters, hand-drawn doodles whose lines "boil" like hand animation, everything moves
// in stop-motion on twos. Her words leave her as handwritten paper scraps. Story -> feeling -> soft conclusion.
// Palette family stays honey / terracotta / caramel.

const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin", "cyrillic", "cyrillic-ext"] }).fontFamily;
const P = { main: "#8A5A12", vivid: "#D49A2A", glow: "#F2D79B", pale: "#FCF5E6" }; // Alicja honey (src/kit/presets/alicja.tsx)
export const ALICJA26_FRAMES = 420;
const INK = "#3B2610";
const PAPER = "#F7ECD9";

const L1 = say(16, "Помню, бабушка звала нас так:");
const L2 = say(84, "Әйдә, чәй эчәбез!", 14);
const L3 = say(182, "И весь дом собирался за столом.");
const L4 = say(300, "Вот это и есть тепло.", 13);
const WORDS = [...L1, ...L2, ...L3, ...L4];
const B2 = 168;
const B3 = 290;

/* ───────── materials ───────── */

/** hand-animation "boil": lines wobble a little every 4 frames */
const Boil: React.FC<{ frame: number }> = ({ frame }) => {
  const seed = Math.floor(frame / 4) % 6;
  return (
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <filter id="alicja-boil" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
};

/** torn paper outline as a CSS polygon (deterministic) */
const torn = (seed: number, jag = 3.2): string => {
  const pts: string[] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${rand(seed + i) * jag}%`);
  for (let i = 0; i <= 6; i++) pts.push(`${100 - rand(seed + 40 + i) * jag}% ${(i / 6) * 100}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - rand(seed + 80 + i) * jag}%`);
  for (let i = 6; i >= 0; i--) pts.push(`${rand(seed + 120 + i) * jag}% ${(i / 6) * 100}%`);
  return `polygon(${pts.join(", ")})`;
};

/** washi tape strip */
const Tape: React.FC<{ x: number; y: number; w: number; rot: number; color?: string; label?: string; style?: React.CSSProperties }> = ({ x, y, w, rot, color = P.vivid, label, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: 58, transform: `rotate(${rot}deg)`, background: `repeating-linear-gradient(-45deg, ${rgba(color, 0.55)} 0 14px, ${rgba(color, 0.4)} 14px 28px)`, clipPath: "polygon(0 8%, 3% 0, 6% 9%, 9% 0, 100% 0, 97% 10%, 100% 22%, 97% 34%, 100% 48%, 97% 62%, 100% 76%, 97% 90%, 100% 100%, 0 100%, 3% 88%, 0 74%, 3% 60%, 0 46%, 3% 32%, 0 18%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: `${GEIST_MONO}, monospace`, fontSize: 24, letterSpacing: "0.12em", color: INK, ...style }}>
    {label}
  </div>
);

const CHIPS = ["#FFF8EA", "#E9B860", "#CFAE82", "#FFFFFF", "#F3D9A4", "#3B2610"];
/** a word of cut-paper letters, each slapped on (stop-motion, no overshoot) */
const CutWord: React.FC<{ frame: number; text: string; at: number; step?: number; size: number; seed: number; style?: React.CSSProperties }> = ({ frame, text, at, step = 4, size, seed, style }) => {
  let n = 0;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", flexWrap: "wrap", columnGap: size * 0.32, rowGap: size * 0.12, ...style }}>
      {text.split(" ").map((word, wi) => (
        <div key={wi} style={{ display: "flex", alignItems: "flex-end", gap: size * 0.06, flexWrap: "nowrap" }}>
          {word.split("").map((ch) => {
            const i = n++;
            const t = onTwos(frame) - (at + i * step);
            if (t < 0) return null;
            const k = Math.min(1, t / 6);
            const bg = CHIPS[Math.floor(rand(seed + i) * CHIPS.length)];
            const dark = bg === "#3B2610";
            const hand = rand(seed + i * 3) > 0.62;
            const rot = (rand(seed + i * 7) - 0.5) * 14;
            return (
              <div key={i} style={{ background: bg, padding: `${size * 0.04}px ${size * 0.1}px ${size * 0.02}px`, transform: `rotate(${rot}deg) translateY(${(rand(seed + i * 11) - 0.5) * size * 0.12}px) scale(${lerp(1.25, 1, k)})`, opacity: k > 0 ? 1 : 0, clipPath: torn(seed * 7 + i, 4), boxShadow: "0 3px 0 rgba(60,35,10,0.08)", filter: "drop-shadow(0 8px 10px rgba(80,50,10,0.18))" }}>
                <span style={{ fontFamily: hand ? `${HAND}, cursive` : `${GEIST}, sans-serif`, fontWeight: hand ? 700 : 800, fontSize: hand ? size * 1.08 : size, lineHeight: 1, letterSpacing: "-0.02em", color: dark ? PAPER : ch.match(/[әөүҗңһ]/i) ? P.main : INK, display: "block" }}>{ch}</span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** handwriting that writes itself word by word (each word revealed left to right, on twos) */
const Handwrite: React.FC<{ frame: number; words: { f: number; w: string }[]; size: number; color?: string; style?: React.CSSProperties }> = ({ frame, words, size, color = INK, style }) => (
  <div style={{ display: "flex", flexWrap: "wrap", columnGap: size * 0.24, filter: "url(#alicja-boil)", ...style }}>
    {words.map((x, i) => {
      const k = progress(onTwos(frame), x.f - 4, x.f + Math.max(8, x.w.length * 1.6));
      return (
        <span key={i} style={{ fontFamily: `${HAND}, cursive`, fontWeight: 700, fontSize: size, lineHeight: 1.05, color, clipPath: `inset(-20% ${(1 - k) * 100}% -20% -4%)`, display: "inline-block" }}>
          {x.w}
        </span>
      );
    })}
  </div>
);

/** a hand-drawn stroke (draws itself, then boils) */
const Doodle: React.FC<{ frame: number; at: number; d: string; x: number; y: number; w: number; h: number; dur?: number; color?: string; width?: number; fill?: string }> = ({ frame, at, d, x, y, w, h, dur = 18, color = INK, width = 5, fill }) => {
  const k = ease.out(progress(onTwos(frame), at, at + dur));
  if (k <= 0) return null;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: x, top: y, overflow: "visible", filter: "url(#alicja-boil)" }}>
      {fill && <path d={d} fill={fill} opacity={k} />}
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - k} />
    </svg>
  );
};

/** polaroid that develops: milky -> warm colour */
const Polaroid: React.FC<{ frame: number; at: number; x: number; y: number; rot: number; pose: string; caption: string; host?: HostId; backdrop?: string; scale?: number }> = ({ frame, at, x, y, rot, pose, caption, host = "alicja", backdrop, scale = 1 }) => {
  const f = onTwos(frame);
  const drop = progress(f, at, at + 8);
  if (drop <= 0) return null;
  const dev = ease.inOut(progress(f, at + 10, at + 110));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 380, padding: "22px 22px 86px", background: "#FFFDF8", transform: `rotate(${rot + (1 - drop) * 6}deg) translateY(${(1 - drop) * -40}px) scale(${lerp(1.08, 1, drop) * scale})`, transformOrigin: "0 0", boxShadow: "0 2px 0 rgba(0,0,0,0.04), 0 26px 40px -16px rgba(80,50,10,0.35)" }}>
      <div style={{ position: "relative", width: 336, height: 336, overflow: "hidden", background: backdrop ?? `radial-gradient(120% 90% at 30% 20%, #FFE3A8, ${P.vivid} 55%, #A2622A)` }}>
        <Img src={posePhoto(host, pose)} style={{ position: "absolute", left: -60, top: 14, width: 456, height: 498, objectFit: "contain", objectPosition: "50% 0%" }} />
        {/* the film is still developing */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #DDE4E6, #C9D2D6)", opacity: 1 - dev }} />
        <div style={{ position: "absolute", inset: 0, background: "rgba(255,190,110,0.16)", mixBlendMode: "multiply" }} />
      </div>
      <div style={{ position: "absolute", left: 26, right: 20, bottom: 18, fontFamily: `${HAND}, cursive`, fontWeight: 700, fontSize: 44, color: INK, transform: "rotate(-2deg)" }}>{caption}</div>
      <Tape x={120} y={-30} w={150} rot={-6} />
    </div>
  );
};

/* ───────── speech: every word on a handwritten paper scrap ───────── */
const Scraps: React.FC<SpeechProps> = ({ frame, words, head, headX, dirAt, size }) => {
  const f = onTwos(frame);
  return (
    <>
      {words.map((w, i) => {
        const d = f - w.f;
        const LIFE = 38;
        if (d < 0 || d > LIFE || w.w.length < 2) return null;
        const dir = dirAt(w.f, i);
        const lane = (i * 37) % 4;
        const fly = ease.out(Math.min(1, d / 12));
        const fall = Math.max(0, d - 28) / 10;
        const x = headX(w.f) + dir * (110 + fly * (170 + lane * 40)) * size;
        const y = head.y - (30 + fly * (40 + lane * 62)) * size + fall * fall * 120;
        const rot = (rand(i * 5) - 0.5) * 16 + dir * (1 - fly) * 10 + fall * 18 * dir;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg)`, opacity: 1 - Math.min(1, fall * 0.9), filter: "drop-shadow(0 6px 8px rgba(80,50,10,0.22))" }}>
            <div style={{ background: i % 4 === 3 ? "#F3D9A4" : "#FFFDF6", padding: `${8 * size}px ${22 * size}px ${4 * size}px`, clipPath: torn(i * 13 + 5, 6) }}>
              <span style={{ fontFamily: `${HAND}, cursive`, fontWeight: 700, fontSize: 46 * size, lineHeight: 1, color: INK, whiteSpace: "nowrap" }}>{w.w}</span>
            </div>
          </div>
        );
      })}
    </>
  );
};

/** page of the album turning away (stop-motion) */
const turn = (frame: number, at: number): React.CSSProperties => {
  const k = ease.in(progress(onTwos(frame), at, at + 16));
  return k <= 0 ? {} : { transform: `perspective(2200px) rotateY(${-k * 96}deg)`, transformOrigin: "0% 50%", opacity: k > 0.92 ? 0 : 1, filter: `brightness(${1 - k * 0.15})` };
};

const CUPS = [
  { a: -120, t: "әби" },
  { a: -60, t: "бабай" },
  { a: 0, t: "әни" },
  { a: 60, t: "әти" },
  { a: 120, t: "апа" },
  { a: 180, t: "мин" },
];

export const Alicja26: React.FC<{ frame: number }> = ({ frame }) => {
  const f = onTwos(frame);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Boil frame={frame} />
      <ShaderGate style={{ inset: 0 }} label="alicja paper">
        <PaperTexture speed={0} frame={0} fit="cover" scale={1} colorBack={PAPER} colorPaper={PAPER} colorShadow="#C9A97A" roughness={0.35} fiber={0.45} fiberSize={0.4} folds={0.35} wrinkles={0.6} wrinkleSize={0.5} crumples={0.25} drops={0.2} seed={7} width={1080} height={1920} />
      </ShaderGate>
      {/* page 1: the memory */}
      {frame < B2 + 18 && (
        <AbsoluteFill style={turn(frame, B2)}>
          <Tape x={96} y={196} w={250} rot={-4} label="ЛЕТО · 2009" />
          <Handwrite frame={frame} words={L1} size={88} style={{ position: "absolute", left: 100, top: 280, width: 560 }} />
          <Polaroid frame={frame} at={26} x={620} y={300} rot={6} pose="laughing" caption="у әби, 2009" />
          <CutWord frame={frame} text="Әйдә," at={L2[0].f - 2} size={112} seed={3} style={{ position: "absolute", left: 96, top: 860 }} />
          <CutWord frame={frame} text="чәй эчәбез!" at={L2[1].f - 2} size={104} seed={11} style={{ position: "absolute", left: 96, top: 1010, width: 900 }} />
          <Doodle frame={frame} at={L2[2].f + 20} x={700} y={1170} w={200} h={120} d="M190 100 C 140 110, 90 90, 60 40 M60 40 L 52 74 M60 40 L 92 52" />
          {f >= L2[2].f + 26 && <div style={{ position: "absolute", left: 470, top: 1210, transform: "rotate(-4deg)", fontFamily: `${HAND}, cursive`, fontWeight: 700, fontSize: 60, color: P.main, filter: "url(#alicja-boil)", clipPath: `inset(-20% ${(1 - progress(f, L2[2].f + 26, L2[2].f + 44)) * 100}% -20% -4%)` }}>пошли пить чай!</div>}
        </AbsoluteFill>
      )}
      {/* page 2: everybody at the table (top view, drawn by hand) */}
      {frame >= B2 + 4 && frame < B3 + 18 && (
        <AbsoluteFill style={turn(frame, B3)}>
          <Handwrite frame={frame} words={L3} size={84} style={{ position: "absolute", left: 100, top: 230, width: 880 }} />
          <Doodle frame={frame} at={B2 + 8} x={240} y={500} w={600} h={600} d="M300 20 C 460 20, 580 140, 580 300 C 580 460, 460 580, 300 580 C 140 580, 20 460, 20 300 C 20 140, 140 22, 304 24" dur={20} width={6} fill={rgba("#E9B860", 0.25)} />
          {/* teapot */}
          <div style={{ position: "absolute", left: 400, top: 680, width: 280, height: 230, transform: "scale(1.65)", transformOrigin: "50% 50%" }}>
            <Doodle frame={frame} at={B2 + 22} x={55} y={45} w={170} h={140} d="M45 60 C 45 20, 125 20, 125 60 C 140 110, 30 110, 45 60 Z M125 70 C 150 60, 160 40, 168 30 M45 70 C 25 70, 18 90, 40 100 M70 30 L 100 30" dur={14} fill="#FFFDF6" width={3.5} />
          </div>
          {CUPS.map((c, i) => {
            const at = (L3[Math.min(i, L3.length - 1)]?.f ?? B2) + 2;
            const a = (c.a * Math.PI) / 180;
            const cx = 540 + Math.sin(a) * 300;
            const cy = 800 - Math.cos(a) * 300;
            return (
              <React.Fragment key={c.t}>
                <Doodle frame={frame} at={at - 2} x={cx - 64} y={cy - 64} w={130} h={130} d="M64 4 C 98 4, 124 30, 124 64 C 124 98, 98 124, 64 124 C 30 124, 4 98, 4 64 C 4 30, 30 4, 64 4 Z" dur={8} width={3.5} fill="#FFFDF6" />
                <Doodle frame={frame} at={at} x={cx - 44} y={cy - 44} w={110} h={90} d="M44 6 C 68 6, 82 22, 82 44 C 82 66, 66 82, 44 82 C 22 82, 6 66, 6 44 C 6 22, 22 6, 44 6 Z M82 40 C 100 40, 104 56, 84 58" dur={10} fill={i % 2 ? "#E9B860" : "#F3D9A4"} />
                <Doodle frame={frame} at={at + 8} x={cx - 18} y={cy - 122} w={40} h={50} d="M14 48 C 2 36, 26 26, 14 14 C 6 6, 18 2, 16 0" dur={10} width={4} color={rgba(INK, 0.7)} />
                {f >= at + 6 && <div style={{ position: "absolute", left: cx + (Math.sin(a) >= 0 ? 72 : -172), top: cy - 26, width: 100, textAlign: Math.sin(a) >= 0 ? "left" : "right", fontFamily: `${HAND}, cursive`, fontWeight: 700, fontSize: 46, color: P.main, transform: `rotate(${(rand(i) - 0.5) * 10}deg)`, filter: "url(#alicja-boil)" }}>{c.t}</div>}
              </React.Fragment>
            );
          })}
        </AbsoluteFill>
      )}
      {/* page 3: the feeling */}
      {frame >= B3 + 4 && (
        <AbsoluteFill>
          <Handwrite frame={frame} words={L4.slice(0, 4)} size={92} style={{ position: "absolute", left: 100, top: 360, width: 880 }} />
          <CutWord frame={frame} text="ТЕПЛО" at={L4[4].f - 2} step={5} size={200} seed={29} style={{ position: "absolute", left: 86, top: 520 }} />
          <Tape x={70} y={520} w={170} rot={-28} color={P.main} style={{ opacity: f >= L4[4].f + 26 ? 1 : 0 }} />
          <Tape x={830} y={740} w={170} rot={-24} color={P.main} style={{ opacity: f >= L4[4].f + 30 ? 1 : 0 }} />
          <Doodle frame={frame} at={L4[4].f + 30} x={760} y={380} w={180} h={170} d="M90 160 C 20 110, 0 60, 30 30 C 55 6, 85 20, 90 50 C 96 20, 126 6, 150 30 C 180 60, 160 110, 90 160 Z" dur={16} color={P.main} width={6} fill={rgba(P.vivid, 0.3)} />
          <Doodle frame={frame} at={L4[4].f + 40} x={110} y={790} w={700} h={60} d="M6 30 C 120 6, 240 54, 360 28 C 470 6, 580 50, 690 24" dur={18} color={P.vivid} width={7} />
          {f >= L4[4].f + 50 && <div style={{ position: "absolute", left: 120, top: 860, transform: "rotate(-2deg)", fontFamily: `${HAND}, cursive`, fontWeight: 700, fontSize: 64, color: INK, filter: "url(#alicja-boil)", clipPath: `inset(-20% ${(1 - progress(f, L4[4].f + 50, L4[4].f + 70)) * 100}% -20% -4%)` }}>и пахнет чак-чаком</div>}
        </AbsoluteFill>
      )}
      <Host frame={frame} host="alicja" words={WORDS} speech={Scraps} keys={[{ at: 0, e: "dreamy" }, { at: L2[0].f, e: "waving" }, { at: L3[0].f, e: "delighted" }, { at: L4[0].f, e: "hand-on-heart" }, { at: L4[4].f + 10, e: "touched" }]} />
    </AbsoluteFill>
  );
};

/* ───────── exports for reels (relay look: src/kit/styles26/look.ts) ───────── */
/** her world: real paper + the boil filter used by every hand-drawn line */
export const AlicjaWorld: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Boil frame={frame} />
    <ShaderGate style={{ inset: 0 }} label="alicja paper">
      <PaperTexture speed={0} frame={0} fit="cover" scale={1} colorBack={PAPER} colorPaper={PAPER} colorShadow="#C9A97A" roughness={0.35} fiber={0.45} fiberSize={0.4} folds={0.35} wrinkles={0.6} wrinkleSize={0.5} crumples={0.25} drops={0.2} seed={7} width={1080} height={1920} />
    </ShaderGate>
  </AbsoluteFill>
);
export { CutWord, Doodle, Handwrite, Polaroid, Tape, torn };
export const AlicjaSpeech = Scraps;
export const ALICJA = { P, INK, PAPER, HAND };
/** scene transition: the album page turns in and away, on twos */
export const alicjaScene = (frame: number, [a, b]: readonly [number, number]): React.CSSProperties => {
  const f = onTwos(frame);
  const i = a === 0 ? 1 : ease.out(progress(f, a - 2, a + 14));
  const o = ease.in(progress(f, b - 2, b + 14));
  if (i <= 0 || o >= 1) return { opacity: 0 };
  return { transform: `perspective(2200px) rotateY(${(1 - i) * 70 - o * 96}deg)`, transformOrigin: "0% 50%", opacity: o > 0.92 ? 0 : 1, filter: `brightness(${1 - (1 - i) * 0.1 - o * 0.15})` };
};
/** hand-drawn doodles (path data in their own box w x h) */
export const DOODLE: Record<string, { d: string; w: number; h: number }> = {
  heart: { d: "M90 160 C 20 110, 0 60, 30 30 C 55 6, 85 20, 90 50 C 96 20, 126 6, 150 30 C 180 60, 160 110, 90 160 Z", w: 180, h: 170 },
  arrow: { d: "M190 100 C 140 110, 90 90, 60 40 M60 40 L 52 74 M60 40 L 92 52", w: 200, h: 120 },
  underline: { d: "M6 30 C 120 6, 240 54, 360 28 C 470 6, 580 50, 690 24", w: 700, h: 60 },
  cup: { d: "M30 40 L 40 120 C 42 134, 112 134, 114 120 L 124 40 Z M124 60 C 150 58, 152 96, 120 100 M50 26 C 44 14, 58 8, 52 -4 M78 26 C 72 14, 86 8, 80 -4", w: 160, h: 140 },
  plate: { d: "M10 70 C 10 30, 230 30, 230 70 C 230 110, 10 110, 10 70 Z M50 70 C 50 50, 190 50, 190 70 C 190 90, 50 90, 50 70 Z M80 60 C 100 50, 140 50, 160 62", w: 240, h: 120 },
  jar: { d: "M40 40 L 120 40 L 124 60 C 150 70, 150 150, 130 170 L 30 170 C 10 150, 10 70, 36 60 Z M36 60 L 124 60 M60 100 C 70 90, 90 90, 100 100 C 90 112, 70 112, 60 100 Z", w: 160, h: 180 },
  bee: { d: "M40 50 C 40 30, 90 30, 90 50 C 90 70, 40 70, 40 50 Z M55 33 L 55 67 M72 33 L 72 67 M50 34 C 40 10, 64 8, 62 32 M70 32 C 76 8, 100 14, 82 36", w: 120, h: 80 },
  plane: { d: "M10 60 L 150 20 L 120 70 Z M120 70 L 100 110 L 90 64 M150 20 L 90 64", w: 160, h: 120 },
  pin: { d: "M40 10 C 70 10, 76 40, 64 58 L 40 96 L 16 58 C 4 40, 10 10, 40 10 Z M40 30 C 50 30, 50 46, 40 46 C 30 46, 30 30, 40 30 Z", w: 80, h: 100 },
  book: { d: "M10 20 C 50 10, 90 14, 110 30 C 130 14, 170 10, 210 20 L 210 130 C 170 120, 130 124, 110 140 C 90 124, 50 120, 10 130 Z M110 30 L 110 140", w: 220, h: 150 },
  towel: { d: "M10 10 L 170 10 L 170 140 L 10 140 Z M10 40 L 170 40 M10 110 L 170 110 M30 140 L 30 160 M60 140 L 60 160 M90 140 L 90 160 M120 140 L 120 160 M150 140 L 150 160", w: 180, h: 170 },
  flute: { d: "M20 200 L 200 20 M34 208 L 208 34 M20 200 L 34 208 M200 20 L 208 34 M80 152 L 90 142 M110 122 L 120 112 M140 92 L 150 82", w: 230, h: 230 },
  note: { d: "M20 80 C 20 66, 44 66, 44 80 C 44 94, 20 94, 20 80 Z M44 80 L 44 14 L 70 24", w: 80, h: 100 },
  star: { d: "M50 6 L 62 38 L 96 40 L 70 60 L 80 94 L 50 74 L 20 94 L 30 60 L 4 40 L 38 38 Z", w: 100, h: 100 },
};
