import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, INTER } from "../../kit/design";
import { SPRING, lerp, springAt } from "../../stage/motion";
import { rand } from "./posts";

// Kinetic swarms (posts.design: daz / OutLaunch creators and Krea, Nov 2026), light mode, 1080x1920.
// BallSwarm = glossy balls that regroup into shapes around a phrase; Phrases = small centered phrase built word by word
// with accent words; LetterSwarm = a round cloud of letters that gathers into a word.

/* ───────────────────────── Phrases ───────────────────────── */

export type PhraseKey = { at: number; text: string };
const words = (s: string) => s.split(/\s+/).filter(Boolean);
const plain = (w: string) => w.replace(/\*/g, "");

/**
 * Small centered phrase, words rise in one by one (blur -> sharp); *word* = accent color.
 * A phrase that continues the previous one ("Застряли" -> "Застряли на ожидании") keeps the shared words still.
 */
export const Phrases: React.FC<{ frame: number; items: PhraseKey[]; accent?: string; color?: string; size?: number; y?: number; stagger?: number; weight?: number }> = ({
  frame,
  items,
  accent = "#14935F",
  color = INK,
  size = 66,
  y = 960,
  stagger = 5,
  weight = 400,
}) => {
  const idx = items.reduce((n, it, i) => (frame >= it.at ? i : n), -1);
  if (idx < 0) return null;
  const cur = items[idx];
  const ws = words(cur.text);
  const prev = idx > 0 ? words(items[idx - 1].text).map(plain) : [];
  let keep = 0;
  while (keep < ws.length && keep < prev.length && plain(ws[keep]) === prev[keep]) keep++;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: y, transform: "translateY(-50%)", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.26, rowGap: size * 0.1, fontFamily: `${INTER}, sans-serif`, fontWeight: weight, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1.1, color }}>
      {ws.map((w, i) => {
        const s = i < keep ? 1 : springAt(frame, cur.at + (i - keep) * stagger, SPRING.smooth);
        const hi = w.startsWith("*");
        return (
          <span key={`${idx}-${i}`} style={{ display: "inline-block", color: hi ? accent : undefined, opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * size * 0.45}px)`, filter: s < 0.98 ? `blur(${(1 - Math.min(1, s)) * 10}px)` : undefined }}>
            {plain(w)}
          </span>
        );
      })}
    </div>
  );
};

/* ───────────────────────── BallSwarm ───────────────────────── */

export type SwarmForm = "hidden" | "scatter" | "ring" | "arc" | "cluster" | "trail" | "dots";
/** at = start of the move, form = shape, count = how many balls are visible in it (more appear, extra ones shrink away) */
export type SwarmKey = { at: number; form: SwarmForm; count?: number };

type P = { x: number; y: number; s: number };
const formPos = (form: SwarmForm, i: number, n: number, f: number, cy: number): P => {
  switch (form) {
    case "hidden":
      return { x: 540, y: cy, s: 0 };
    case "scatter": {
      // random spots, never on the text band in the middle
      for (let k = 0; k < 12; k++) {
        const x = 70 + rand(i * 31 + k * 7) * 940;
        const y = 230 + rand(i * 17 + k * 13 + 5) * 1460;
        if (Math.abs(y - cy) > 120 || Math.abs(x - 540) > 400) return { x, y, s: 1 };
      }
      return { x: 120, y: cy - 300, s: 1 };
    }
    case "ring": {
      const a = (i / n) * Math.PI * 2 + f * 0.006;
      return { x: 540 + 455 * Math.cos(a), y: cy + 560 * Math.sin(a), s: 1 }; // oval: clears a long phrase
    }
    case "arc": {
      // rainbow over the phrase, ends hanging below it
      const a = Math.PI * 0.85 + (i / Math.max(1, n - 1)) * Math.PI * 1.3 + Math.sin(f * 0.02) * 0.04;
      return { x: 540 + 455 * Math.cos(a), y: cy + 40 + 520 * Math.sin(a), s: 1 };
    }
    case "cluster": {
      const r = 26 * Math.sqrt(i);
      const a = i * 2.39996 + f * 0.01;
      return { x: 540 + r * Math.cos(a), y: cy + 260 + r * Math.sin(a), s: 0.9 };
    }
    case "trail": {
      const x = 260 + i * 16 + Math.sin(f * 0.05) * 40;
      return { x, y: cy + 300 + Math.sin(i * 0.28 + f * 0.09) * 50, s: 1 };
    }
    case "dots": {
      // small dotted ellipsis under the phrase (the "coming soon" beat)
      return { x: 540 + (i - (n - 1) / 2) * 90, y: cy + 150, s: 0.45 };
    }
  }
};

/** One glossy ball (accent tint, white highlight on top, darker belly) */
export const GlossBall: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <div style={{ position: "relative", width: size, height: size * 0.9, borderRadius: "50%", background: `radial-gradient(ellipse 80% 70% at 50% 32%, color-mix(in oklab, ${color} 30%, white) 0%, color-mix(in oklab, ${color} 70%, white) 30%, ${color} 62%, color-mix(in oklab, ${color} 75%, black) 100%)`, boxShadow: `0 ${size * 0.12}px ${size * 0.25}px color-mix(in oklab, ${color} 35%, transparent)` }}>
    <div style={{ position: "absolute", left: "26%", top: "8%", width: "48%", height: "22%", borderRadius: "50%", background: "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(255,255,255,0))" }} />
  </div>
);

/**
 * Glossy balls that live around a phrase and regroup by keys: scatter -> ring -> arc -> cluster -> trail -> dots...
 * Each ball springs to its spot in the new shape with a small per-ball delay, and floats while it waits.
 */
export const BallSwarm: React.FC<{ frame: number; keys: SwarmKey[]; n?: number; color?: string; size?: number; cy?: number; stagger?: number }> = ({
  frame,
  keys,
  n = 26,
  color = "#1DB37C",
  size = 74,
  cy = 960,
  stagger = 1.2,
}) => (
  <AbsoluteFill>
    {Array.from({ length: n }, (_, i) => {
      let p: P = { x: 540, y: cy, s: 0 };
      keys.forEach((k, ki) => {
        const cnt = Math.min(n, k.count ?? n);
        const target = i < cnt ? formPos(k.form, i, cnt, frame, cy) : { ...p, s: 0 };
        const t = ki === 0 ? (frame >= k.at ? 1 : 0) : springAt(frame, k.at + i * stagger, k.form === "cluster" || k.form === "trail" ? SPRING.snappy : SPRING.smooth);
        if (p.s < 0.01) p = { ...target, s: p.s }; // a ball that was not there pops in at its new spot
        p = { x: lerp(p.x, target.x, t), y: lerp(p.y, target.y, t), s: lerp(p.s, target.s, t) };
      });
      if (p.s <= 0.01) return null;
      const fx = Math.sin(frame * 0.035 + i * 1.3) * 7;
      const fy = Math.cos(frame * 0.03 + i * 2.1) * 9;
      const sz = size * (0.86 + rand(i + 99) * 0.24);
      return (
        <div key={i} style={{ position: "absolute", left: p.x + fx - sz / 2, top: p.y + fy - sz / 2, transform: `scale(${Math.max(0, p.s)})` }}>
          <GlossBall size={sz} color={color} />
        </div>
      );
    })}
  </AbsoluteFill>
);

/* ───────────────────────── LetterSwarm ───────────────────────── */

const ALPHABET = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ";

/**
 * A round cloud of letters (word letters + `extra` loose ones, mixed colors, turned along the circle) slowly turning;
 * at `gather` the word's letters fly to their places and the loose ones scatter out and fade.
 */
export const LetterSwarm: React.FC<{ frame: number; at?: number; gather: number; text: string; size?: number; colors?: string[]; color?: string; extra?: number; cy?: number; radius?: number; font?: string; weight?: number; alphabet?: string }> = ({
  frame,
  at = 0,
  gather,
  text,
  size = 170,
  colors = ["#E0452B", INK],
  color = INK,
  extra = 46,
  cy = 960,
  radius = 340,
  font = `${INTER}, sans-serif`,
  weight = 500,
  alphabet = ALPHABET,
}) => {
  const chars = [...text];
  const abc = [...alphabet];
  const spin = (Math.max(0, frame - at) * 0.25 * Math.PI) / 180;
  const estW = size * 0.6;
  const cloud = (k: number) => {
    const r = radius * Math.sqrt(0.08 + 0.92 * rand(k * 3.1 + 1));
    const a = rand(k * 7.7 + 2) * Math.PI * 2 + spin;
    return { x: 540 + r * Math.cos(a), y: cy + r * Math.sin(a), rot: (a * 180) / Math.PI + 90 + (rand(k + 5) - 0.5) * 50, c: colors[Math.floor(rand(k * 11 + 3) * colors.length)] };
  };
  const style: React.CSSProperties = { fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1, letterSpacing: "-0.02em" };
  return (
    <AbsoluteFill>
      {/* loose letters */}
      {Array.from({ length: extra }, (_, j) => {
        const k = j + 100;
        const c = cloud(k);
        const pin = springAt(frame, at + j * 0.6, SPRING.bouncy);
        const out = springAt(frame, gather + (j % 9), SPRING.soft);
        if (pin <= 0) return null;
        const dx = c.x - 540;
        const dy = c.y - cy;
        return (
          <div key={k} style={{ ...style, position: "absolute", left: c.x + dx * out * 1.6, top: c.y + dy * out * 1.6, color: c.c, transform: `translate(-50%, -50%) rotate(${c.rot + out * 90}deg) scale(${0.32 * Math.min(1, pin)})`, opacity: Math.max(0, 1 - out * 1.3) }}>
            {abc[Math.floor(rand(k * 5) * abc.length)]}
          </div>
        );
      })}
      {/* the word, laid out by the browser; letters start from their spot in the cloud */}
      <div style={{ position: "absolute", left: 0, right: 0, top: cy, transform: "translateY(-50%)", display: "flex", justifyContent: "center", ...style }}>
        {chars.map((ch, i) => {
          const c = cloud(i);
          const pin = springAt(frame, at + i * 2, SPRING.bouncy);
          const t = springAt(frame, gather + i * 2.5, SPRING.smooth);
          const homeX = 540 + (i - (chars.length - 1) / 2) * estW;
          const ox = (c.x - homeX) * (1 - t);
          const oy = (c.y - cy) * (1 - t);
          return (
            <span key={i} style={{ display: "inline-block", whiteSpace: "pre", color: t > 0.5 ? color : c.c, opacity: Math.min(1, pin * 1.5), transform: `translate(${ox}px, ${oy}px) rotate(${c.rot * (1 - t)}deg) scale(${lerp(0.32, 1, Math.min(1, t)) * Math.min(1, pin)})` }}>
              {ch}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
