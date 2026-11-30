import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadGeistMono } from "@remotion/google-fonts/GeistMono";
import { loadFont as loadOnest } from "@remotion/google-fonts/Onest";
import { loadFont as loadUnbounded } from "@remotion/google-fonts/Unbounded";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { TatAvatar, type AvatarKey, type StanceKey } from "../TatAvatar";
import { QUAD_FIT, type HostId } from "../quadFit";
import { ease, progress, springAt, SPRING, type SpringConfig } from "../../stage/motion";

// Styles 2026 (draft, 2026-11-30): new looks for the five hosts, proposed after the user found the old presets dated.
// Ahu - Liquid Glass, Alicja - Aurora + grain, Kamilya - modern heritage editorial, Aysylu - chrome / iridescent Y2K,
// Chulpan - bento lab. Demos live in the Playground (style26-<host>-*); once approved they move into src/kit/presets/<host>.tsx.

const SUB = ["latin", "cyrillic", "cyrillic-ext"] as const;
export const GEIST = loadGeist("normal", { weights: ["400", "500", "600", "700", "800"], subsets: [...SUB] }).fontFamily;
export const GEIST_MONO = loadGeistMono("normal", { weights: ["400", "500"], subsets: [...SUB] }).fontFamily;
export const ONEST = loadOnest("normal", { weights: ["400", "500", "600", "700"], subsets: [...SUB] }).fontFamily;
export const UNBOUNDED = loadUnbounded("normal", { weights: ["500", "800", "900"], subsets: [...SUB] }).fontFamily;
export const CORMORANT = loadCormorant("normal", { weights: ["500", "600", "700"], subsets: [...SUB] }).fontFamily;
export const CORMORANT_I = loadCormorant("italic", { weights: ["500", "600"], subsets: [...SUB] }).fontFamily;
export const JETBRAINS = loadJetBrains("normal", { weights: ["400", "500"], subsets: [...SUB] }).fontFamily;
export const CAVEAT = loadCaveat("normal", { weights: ["500", "700"], subsets: [...SUB] }).fontFamily;

export const rgba = (hex: string, a: number) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

/** 2026 text reveal: from blur + small rise to sharp (per word / per element) */
export const blurIn = (frame: number, at: number, cfg: SpringConfig = SPRING.smooth, rise = 26, blur = 18): React.CSSProperties => {
  const t = springAt(frame, at, cfg);
  const k = Math.min(1, t);
  return { opacity: k, filter: k < 0.999 ? `blur(${(1 - k) * blur}px)` : undefined, transform: `translateY(${(1 - t) * rise}px)` };
};

/** the same backwards (exit) */
export const blurOut = (frame: number, at: number, dur = 16, blur = 22): React.CSSProperties => {
  const k = ease.in(progress(frame, at, at + dur));
  return k <= 0 ? {} : { opacity: 1 - k, filter: `blur(${k * blur}px)`, transform: `scale(${1 - k * 0.04})` };
};

/** Words of a line appearing one by one; `render` styles one word (i = index, t = 0..1 spring) */
/** size = font size of the words (the gap between them is 0.26 of it) */
export const Words: React.FC<{ text: string; frame: number; at: number; size: number; step?: number; render: (w: string, t: number, i: number) => React.ReactNode; style?: React.CSSProperties }> = ({ text, frame, at, size, step = 5, render, style }) => (
  <div style={{ display: "flex", flexWrap: "wrap", columnGap: size * 0.26, ...style }}>
    {text.split(" ").map((w, i) => (
      <React.Fragment key={i}>{render(w, Math.min(1, springAt(frame, at + i * step, SPRING.smooth)), i)}</React.Fragment>
    ))}
  </div>
);

/** Animated film grain (seed changes every 2 frames) */
export const Grain: React.FC<{ frame: number; opacity?: number; freq?: number; blend?: React.CSSProperties["mixBlendMode"] }> = ({ frame, opacity = 0.16, freq = 0.9, blend = "multiply" }) => (
  <AbsoluteFill style={{ opacity, mixBlendMode: blend, pointerEvents: "none" }}>
    <svg width="1080" height="1920">
      <filter id={`grain-${Math.floor(frame / 2) % 6}`}>
        <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={2} seed={Math.floor(frame / 2) % 6} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1080" height="1920" filter={`url(#grain-${Math.floor(frame / 2) % 6})`} />
    </svg>
  </AbsoluteFill>
);

/** A blurred colour blob that drifts slowly (mesh / aurora backgrounds) */
export const Blob: React.FC<{ frame: number; x: number; y: number; r: number; color: string; blur?: number; drift?: number; phase?: number; opacity?: number }> = ({ frame, x, y, r, color, blur = 110, drift = 60, phase = 0, opacity = 1 }) => {
  const t = frame / 60;
  const dx = Math.sin(t * 0.55 + phase) * drift;
  const dy = Math.cos(t * 0.42 + phase * 1.3) * drift * 0.8;
  return <div style={{ position: "absolute", left: x - r + dx, top: y - r + dy, width: r * 2, height: r * 2, borderRadius: "50%", background: color, filter: `blur(${blur}px)`, opacity }} />;
};

/** Host photo at the bottom (same placement as the reels: content stays above ~1300 px) */
export const Host: React.FC<{ frame: number; host: HostId; keys: AvatarKey[]; stances?: StanceKey[]; outline?: string; style?: React.CSSProperties }> = ({ frame, host, keys, stances = [{ at: 0, s: "right" }], outline, style }) => (
  <AbsoluteFill style={style}>
    <TatAvatar frame={frame} keys={keys} dir={`quad/${host}`} fit={QUAD_FIT[host]} stances={stances} outline={outline} />
  </AbsoluteFill>
);

/** Subtitle line with the spoken word highlighted (karaoke), one shared layout, look per style */
export const Caption: React.FC<{
  frame: number;
  words: { f: number; w: string }[];
  y?: number;
  box: React.CSSProperties;
  word: (active: boolean, said: boolean) => React.CSSProperties;
  font: React.CSSProperties;
  enter?: (frame: number, at: number) => React.CSSProperties;
}> = ({ frame, words, y = 1190, box, word, font, enter }) => {
  if (!words.length || frame < words[0].f - 8) return null;
  const at = words[0].f - 8;
  const st = enter ? enter(frame, at) : blurIn(frame, at, SPRING.snappy, 14, 10);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", ...st }}>
      <div style={{ display: "flex", gap: "0.3em", alignItems: "center", ...box, ...font }}>
        {words.map((x, i) => {
          const next = words[i + 1]?.f ?? x.f + 30;
          const active = frame >= x.f && frame < next;
          return (
            <span key={i} style={word(active, frame >= x.f)}>
              {x.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** words of a caption from one start with a fixed step */
export const say = (at: number, text: string, step = 12) => text.split(" ").map((w, i) => ({ f: at + i * step, w }));
