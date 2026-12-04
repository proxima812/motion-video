import React from "react";
import { ArrowUp, Mic, Plus, type LucideIcon } from "lucide-react";
import { AbsoluteFill } from "remotion";
import { INK, INTER, PARAGRAPH, WHITE } from "../../kit/design";
import { SPRING, lerp, springAt } from "../../stage/motion";
import { BORDER, CARD, HAIRLINE, LINE, MUTED, MUTED_FG, RADIUS, SHADOW_XS, STROKE } from "./ui";

// Workspace graphics (posts.design: Ramp Glass and Grok Bot full videos, Nov 2026), light mode, 1080x1920:
// WordWall = rows of huge words with icons sliding past; CursorCards = file cards with multiplayer cursors and name tags;
// PromptBar = a big message field that types, scrolls long text and sends. Surfaces in the reui look (./ui.ts).

/* ───────────────────────── WordWall ───────────────────────── */

export type WallWord = { text: string; icon?: React.ReactNode };

/**
 * Rows of huge words with an icon/emoji after each, every row sliding the opposite way, cropped by the frame
 * ("всё: отделы, темы, люди"). hi = words painted in the accent color. Rows fly in from the sides at `at`.
 */
export const WordWall: React.FC<{ frame: number; at?: number; words: WallWord[]; rows?: number; size?: number; speed?: number; accent?: string; hi?: string[]; cy?: number }> = ({
  frame,
  at = 0,
  words,
  rows = 6,
  size = 150,
  speed = 2.2,
  accent = INK,
  hi = [],
  cy = 960,
}) => {
  const f = Math.max(0, frame - at);
  const lh = size * 1.12;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {Array.from({ length: rows }, (_, r) => {
        const dir = r % 2 === 0 ? -1 : 1;
        const s = springAt(frame, at + r * 3, SPRING.smooth);
        const row = Array.from({ length: 4 }, () => words.map((_, i) => words[(i + r * 2) % words.length])).flat();
        const x = -900 + dir * f * speed + dir * -1 * (1 - s) * 1400;
        return (
          <div key={r} style={{ position: "absolute", left: 0, top: cy - (rows * lh) / 2 + r * lh, height: lh, display: "flex", alignItems: "center", gap: size * 0.3, whiteSpace: "nowrap", transform: `translateX(${x}px)`, opacity: Math.min(1, s * 1.5), fontFamily: `${INTER}, sans-serif`, fontWeight: 500, fontSize: size, letterSpacing: "-0.045em", lineHeight: 1, color: INK }}>
            {row.map((w, i) => (
              <React.Fragment key={i}>
                <span style={{ color: hi.includes(w.text) ? accent : undefined }}>{w.text}</span>
                {w.icon && <span style={{ fontSize: size * 0.62, display: "inline-flex", alignItems: "center", letterSpacing: 0 }}>{w.icon}</span>}
              </React.Fragment>
            ))}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───────────────────────── CursorCards ───────────────────────── */

export type CursorCard = { title: string; sub?: string; icon?: LucideIcon; tint?: string; who: string; color: string; x: number; y: number };

const Arrow: React.FC<{ color?: string }> = ({ color = INK }) => (
  <svg width={54} height={64} viewBox="0 0 22 26" style={{ display: "block", filter: "drop-shadow(0 2px 3px rgba(0, 0, 0, 0.18))" }}>
    <path d="M1.5 1.5 L1.5 20.5 L6.6 15.8 L10.2 24 L13.6 22.5 L10 14.5 L17 14.2 Z" fill={color} stroke={WHITE} strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

/**
 * File cards (icon tile + title + type) pop in around a headline; a multiplayer cursor with a colored name tag
 * flies in to each card, grabs it and keeps wandering with it ("вся команда в одном месте").
 */
export const CursorCards: React.FC<{ frame: number; at?: number; cards: CursorCard[]; headline?: React.ReactNode; cy?: number }> = ({ frame, at = 0, cards, headline, cy = 960 }) => {
  const h = springAt(frame, at, SPRING.smooth);
  return (
    <AbsoluteFill>
      {headline && (
        <div style={{ position: "absolute", left: 80, right: 80, top: cy, transform: `translateY(-50%) scale(${lerp(0.94, 1, Math.min(1, h))})`, textAlign: "center", fontFamily: `${INTER}, sans-serif`, fontWeight: 400, fontSize: 84, letterSpacing: "-0.04em", lineHeight: 1.05, color: INK, opacity: Math.min(1, h * 1.4), filter: `blur(${Math.max(0, 1 - h) * 12}px)` }}>
          {headline}
        </div>
      )}
      {cards.map((c, i) => {
        const t0 = at + 8 + i * 9;
        const pop = springAt(frame, t0, SPRING.bouncy);
        if (pop <= 0) return null;
        const come = springAt(frame, t0 + 10, SPRING.smooth);
        const grab = springAt(frame, t0 + 34, SPRING.soft);
        const wf = Math.max(0, frame - t0 - 34);
        // after the grab the card drifts with the cursor
        const dx = Math.sin(wf * 0.03 + i * 1.7) * 26 * Math.min(1, grab);
        const dy = Math.cos(wf * 0.025 + i * 2.3) * 18 * Math.min(1, grab);
        const away = c.x < 540 ? -1 : 1;
        const cx = lerp(away * 700, 0, come);
        const cyy = lerp(c.y < cy ? -500 : 500, 0, come);
        const Icon = c.icon;
        return (
          <div key={i} style={{ position: "absolute", left: c.x, top: c.y, transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px)` }}>
            <div style={{ ...CARD, padding: 28, display: "flex", alignItems: "center", gap: 22, transform: `scale(${Math.max(0, pop) * lerp(1, 1.04, Math.min(1, grab) * (1 - Math.min(1, grab)) * 4)}) rotate(${(i % 2 ? 1 : -1) * 2}deg)`, filter: pop < 0.95 ? `blur(${(1 - Math.min(1, pop)) * 8}px)` : undefined }}>
              {Icon && (
                <div style={{ width: 84, height: 84, borderRadius: RADIUS.md, background: c.tint ?? MUTED, border: BORDER, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={46} strokeWidth={STROKE} color={INK} />
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <span style={{ fontFamily: `${INTER}, sans-serif`, fontWeight: 500, fontSize: 42, lineHeight: 1, letterSpacing: "-0.02em", color: INK, whiteSpace: "nowrap" }}>{c.title}</span>
                {c.sub && <span style={{ ...PARAGRAPH, fontSize: 30, lineHeight: 1, color: MUTED_FG, whiteSpace: "nowrap" }}>{c.sub}</span>}
              </div>
            </div>
            {/* cursor + name tag, hanging off the bottom of the card */}
            <div style={{ position: "absolute", left: "50%", top: "78%", transform: `translate(${cx}px, ${cyy}px)`, opacity: come > 0.02 ? 1 : 0 }}>
              <Arrow />
              <div style={{ marginTop: -6, marginLeft: 30, padding: "12px 18px", borderRadius: RADIUS.md, background: c.color, color: WHITE, fontFamily: `${INTER}, sans-serif`, fontWeight: 500, fontSize: 32, lineHeight: 1, whiteSpace: "nowrap", boxShadow: SHADOW_XS }}>{c.who}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───────────────────────── PromptBar ───────────────────────── */

/**
 * Big message field: pops in, types `text` (cpf = characters per frame), long text slides left so the caret stays in view,
 * the send button turns dark once there is text and gets pressed at `send` - the message lifts away and the field clears.
 */
export const PromptBar: React.FC<{ frame: number; at?: number; text: string; send?: number; placeholder?: string; cpf?: number; y?: number; size?: number }> = ({
  frame,
  at = 0,
  text,
  send,
  placeholder = "Сообщение",
  cpf = 0.7,
  y = 960,
  size = 64,
}) => {
  const f = frame - at;
  const pop = springAt(frame, at, SPRING.smooth);
  const chars = [...text];
  const n = Math.min(chars.length, Math.max(0, Math.floor((f - 24) * cpf)));
  const sent = send !== undefined && frame >= send;
  const press = send === undefined ? 0 : springAt(frame, send, SPRING.bouncy);
  const lift = send === undefined ? 0 : springAt(frame, send + 4, SPRING.smooth);
  const shown = chars.slice(0, n).join("");
  const has = n > 0;
  const caret = !sent && (n < chars.length || Math.floor(frame / 16) % 2 === 0);
  const H = 176;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y - H / 2, height: H, borderRadius: H / 2, background: WHITE, boxShadow: SHADOW_XS, border: BORDER, display: "flex", alignItems: "center", gap: 0, padding: "0 26px", boxSizing: "border-box", transform: `scale(${lerp(0.9, 1, Math.min(1, pop))})`, opacity: Math.min(1, pop * 1.5) }}>
      <div style={{ width: 120, height: 120, borderRadius: 60, background: MUTED, border: BORDER, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Plus size={58} strokeWidth={STROKE} color={INK} />
      </div>
      {/* text window: left-aligned while short, overflows to the left when long */}
      <div style={{ flex: 1, minWidth: 0, height: "100%", overflow: "hidden", display: "flex", justifyContent: "flex-end", alignItems: "center", maskImage: "linear-gradient(90deg, transparent 0, #000 30px)", WebkitMaskImage: "linear-gradient(90deg, transparent 0, #000 30px)" }}>
        <div style={{ minWidth: "100%", flexShrink: 0, boxSizing: "border-box", paddingLeft: 34, display: "flex", alignItems: "center", whiteSpace: "pre", fontFamily: `${INTER}, sans-serif`, fontWeight: 400, fontSize: size, letterSpacing: "-0.03em", lineHeight: 1, color: INK, transform: `translateY(${-lift * 140}px)`, opacity: sent ? 1 - lift : 1 }}>
          {has || sent ? <span>{shown}</span> : <span style={{ color: MUTED_FG }}>{placeholder}</span>}
          <span style={{ display: "inline-block", width: 3, height: size * 1.05, marginLeft: 6, background: INK, opacity: caret && has ? 1 : 0 }} />
        </div>
      </div>
      <Mic size={52} strokeWidth={STROKE} color={MUTED_FG} style={{ flexShrink: 0, margin: "0 30px 0 20px" }} />
      <div style={{ width: 120, height: 120, borderRadius: 60, flexShrink: 0, background: has && !(sent && lift > 0.6) ? INK : LINE, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - Math.sin(Math.min(1, press) * Math.PI) * 0.14})` }}>
        <ArrowUp size={60} strokeWidth={2} color={WHITE} />
      </div>
    </div>
  );
};
