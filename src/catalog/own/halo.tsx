import React from "react";
import { AbsoluteFill } from "remotion";
import { INTER, WHITE } from "../../kit/design";
import { SPRING, ease, lerp, progress, springAt } from "../../stage/motion";

// Halo type (posts.design: Krea "workflows" feature video, Nov 2026), light mode, 1080x1920:
// warm off-white paper with a halftone dot screen, a soft violet glow in the middle, a line typed with a caret.
// Ink lines are typed in a violet gradient; "white" lines glow up the halo and come in after a drawn squiggle.

/** Paper + halftone dot screen + breathing glow blob. glow 0..1 = how strong the halo is */
export const HalftoneHalo: React.FC<{ frame: number; accent?: string; glow?: number; paper?: string }> = ({ frame, accent = "#8F7FF0", glow = 0.7, paper = "#F3F0ED" }) => {
  const breathe = 1 + Math.sin(frame * 0.03) * 0.04;
  return (
    <AbsoluteFill style={{ background: paper, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 540 - 560, top: 960 - 520, width: 1120, height: 1040, borderRadius: "50%", background: `radial-gradient(closest-side, ${accent} 0%, color-mix(in oklab, ${accent} 70%, transparent) 45%, transparent 100%)`, filter: "blur(50px)", opacity: lerp(0.35, 1, glow), transform: `scale(${breathe * lerp(0.8, 1.15, glow)})` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(60, 40, 70, 0.22) 1.3px, transparent 1.9px)", backgroundSize: "8px 8px", mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 50%, transparent 55%, rgba(120, 90, 80, 0.18) 100%)" }} />
    </AbsoluteFill>
  );
};

export type HaloLine = { at: number; text: string; tone?: "ink" | "white" };

/**
 * Typed lines over HalftoneHalo, one at a time (a new line replaces the old one): characters type in with a blinking caret.
 * tone "ink" = violet gradient text, "white" = the halo glows up, a squiggle draws in, then white text types.
 * cpf = characters per frame. size = max font size (long lines shrink to fit the width).
 */
export const HaloType: React.FC<{ frame: number; lines: HaloLine[]; accent?: string; gradient?: [string, string]; size?: number; cpf?: number; weight?: number }> = ({
  frame,
  lines,
  accent = "#8F7FF0",
  gradient = ["#7B1C86", "#3A2296"],
  size = 132,
  cpf = 0.55,
  weight = 700,
}) => {
  const idx = lines.reduce((n, l, i) => (frame >= l.at ? i : n), -1);
  const cur = idx >= 0 ? lines[idx] : undefined;
  const white = cur?.tone === "white";
  // glow eases between tones
  const wasWhite = idx > 0 && lines[idx - 1].tone === "white";
  const glow = cur ? lerp(wasWhite ? 1 : 0.55, white ? 1 : 0.55, ease.inOut(progress(frame, cur.at, cur.at + 30))) : 0.55;
  const lineDelay = white ? 18 : 0;
  const n = cur ? Math.max(0, Math.floor((frame - cur.at - lineDelay) * cpf)) : 0;
  const shown = cur ? [...cur.text].slice(0, n).join("") : "";
  const typing = cur ? n < [...cur.text].length : false;
  const caretOn = typing || Math.floor(frame / 16) % 2 === 0;
  const fs = cur ? Math.min(size, 960 / (0.56 * Math.max(4, [...cur.text].length))) : size;
  const squiggle = white && cur ? ease.out(progress(frame, cur.at + 2, cur.at + lineDelay + 6)) : 0;
  const pop = cur ? springAt(frame, cur.at, SPRING.smooth) : 0;
  const ink: React.CSSProperties = white
    ? { color: WHITE, textShadow: "0 2px 30px rgba(80, 60, 180, 0.35)" }
    : { backgroundImage: `linear-gradient(90deg, ${gradient[0]}, ${gradient[1]})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
  return (
    <AbsoluteFill>
      <HalftoneHalo frame={frame} accent={accent} glow={glow} />
      {cur && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", fontFamily: `${INTER}, sans-serif`, fontWeight: weight, fontSize: fs, letterSpacing: "-0.055em", lineHeight: 1.1, whiteSpace: "nowrap", transform: `scale(${lerp(0.96, 1, Math.min(1, pop))})` }}>
            {white && (
              <svg width={fs * 0.7} height={fs * 1.1} viewBox="0 0 70 110" style={{ marginRight: fs * 0.05, overflow: "visible" }}>
                <path d="M2 100 C 22 100, 24 60, 36 40 S 58 8, 68 10" fill="none" stroke={WHITE} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - squiggle} />
              </svg>
            )}
            <span style={{ ...ink, paddingRight: 4 }}>{shown}</span>
            <span style={{ display: "inline-block", width: Math.max(4, fs * 0.05), height: fs * 0.92, marginLeft: fs * 0.04, borderRadius: 2, background: white ? WHITE : gradient[1], opacity: caretOn && (shown.length > 0 || !white || squiggle >= 1) ? 1 : 0 }} />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
