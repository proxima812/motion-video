import React from "react";
import { AbsoluteFill } from "remotion";
import { palette } from "../presets";
import { ease, lerp, progress, SPRING } from "../../stage/motion";
import { blurIn, Caption, CORMORANT, CORMORANT_I, Grain, Host, JETBRAINS, rgba, say } from "./shared";

// Kamilya - хранительница, style 2026 «Modern heritage editorial»: museum / magazine layout on warm paper,
// a big high-contrast serif, mono captions, thin rules, risograph halftone art in one ink, page-like mask reveals.
// Palette family stays garnet / rose / olive.

const P = palette("kamilya", "garnet");
export const KAMILYA26_FRAMES = 420;
const PAPER = "#F5EFE6";
const INK = "#2A1A1F";

const mono: React.CSSProperties = { fontFamily: `${JETBRAINS}, monospace`, fontSize: 24, letterSpacing: "0.14em", textTransform: "uppercase", color: rgba(INK, 0.7) };

/** reveal like a printed page sliding from under a mask (bottom -> top) */
const pageIn = (frame: number, at: number, dur = 34): React.CSSProperties => {
  const k = ease.outExpo(progress(frame, at, at + dur));
  return { clipPath: `inset(${(1 - k) * 100}% -4% -4% -4%)`, transform: `translateY(${(1 - k) * 40}px)` };
};

const Rule: React.FC<{ frame: number; at: number; y: number; x?: number; w?: number }> = ({ frame, at, y, x = 100, w = 880 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w * ease.inOut(progress(frame, at, at + 30)), height: 2, background: INK }} />
);

/** risograph halftone triangle (the three corners of the өчпочмак) */
const Halftone: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const k = ease.out(progress(frame, at, at + 40));
  const rot = lerp(-8, 0, k);
  return (
    <svg width="420" height="380" viewBox="0 0 420 380" style={{ transform: `rotate(${rot}deg) scale(${lerp(0.9, 1, k)})`, opacity: k }}>
      <defs>
        <pattern id="ht" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="7" cy="7" r="4.6" fill={P.vivid} />
        </pattern>
        <radialGradient id="htFade" cx="50%" cy="65%" r="65%">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.35" />
        </radialGradient>
        <mask id="htMask">
          <rect width="420" height="380" fill="url(#htFade)" />
        </mask>
      </defs>
      <polygon points="210,14 404,360 16,360" fill="url(#ht)" mask="url(#htMask)" />
      <polygon points="210,14 404,360 16,360" fill="none" stroke={INK} strokeWidth="2.5" />
      {/* misregistered second ink, like riso */}
      <polygon points="216,22 410,368 22,368" fill="none" stroke={P.vivid} strokeWidth="2" opacity="0.6" />
      {[
        [210, 14],
        [404, 360],
        [16, 360],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={11} fill={PAPER} stroke={INK} strokeWidth="2.5" opacity={progress(frame, at + 30 + i * 8, at + 38 + i * 8)} />
      ))}
    </svg>
  );
};

export const Kamilya26: React.FC<{ frame: number }> = ({ frame }) => {
  const b = 230; // second spread: the moral
  const turn = ease.inOut(progress(frame, b - 16, b + 14)); // page turn = wipe up
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Grain frame={frame} opacity={0.22} freq={0.75} />
      {/* masthead */}
      <div style={{ position: "absolute", left: 100, right: 100, top: 170, display: "flex", justifyContent: "space-between", ...mono, ...blurIn(frame, 0, SPRING.smooth, 8, 6) }}>
        <span>Татарверс · Архив</span>
        <span>№ 03 · Кухня</span>
      </div>
      <Rule frame={frame} at={6} y={214} />
      {/* spread 1: the word */}
      {frame < b + 14 && (
        <AbsoluteFill style={{ clipPath: turn > 0 ? `inset(0 0 ${turn * 100}% 0)` : undefined }}>
          <div style={{ position: "absolute", left: 100, top: 262, ...pageIn(frame, 14) }}>
            <div style={{ fontFamily: `${CORMORANT}, serif`, fontWeight: 600, fontSize: 196, letterSpacing: "-0.035em", lineHeight: 0.9, color: P.main }}>Өчпочмак</div>
          </div>
          <div style={{ position: "absolute", left: 104, top: 470, display: "flex", gap: 40, ...mono, color: INK, ...pageIn(frame, 40, 26) }}>
            <span>
              өч <span style={{ color: P.vivid }}>→</span> три
            </span>
            <span>
              почмак <span style={{ color: P.vivid }}>→</span> угол
            </span>
          </div>
          <Rule frame={frame} at={50} y={530} w={880} />
          <div style={{ position: "absolute", left: 100, top: 580 }}>
            <Halftone frame={frame} at={64} />
          </div>
          <div style={{ position: "absolute", left: 560, top: 600, width: 420, ...pageIn(frame, 90, 30) }}>
            <div style={{ ...mono, fontSize: 22, color: P.vivid }}>Fig. 1</div>
            <div style={{ fontFamily: `${CORMORANT_I}, serif`, fontStyle: "italic", fontWeight: 500, fontSize: 50, lineHeight: 1.08, color: INK, marginTop: 12 }}>Три угла - и в каждом начинка: мясо, лук, картофель.</div>
          </div>
        </AbsoluteFill>
      )}
      {/* spread 2: the moral (pull quote) */}
      {frame >= b - 16 && (
        <AbsoluteFill style={{ clipPath: `inset(${(1 - turn) * 100}% 0 0 0)` }}>
          <div style={{ position: "absolute", left: 100, top: 380, ...mono, color: P.vivid, ...pageIn(frame, b + 4, 24) }}>Раньше → сейчас</div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 470, fontFamily: `${CORMORANT_I}, serif`, fontStyle: "italic", fontWeight: 600, fontSize: 92, letterSpacing: "-0.02em", lineHeight: 1.02, color: P.main }}>
            {["«Рецепт не записывали,", "его передавали", "из рук в руки»"].map((l, i) => (
              <div key={i} style={pageIn(frame, b + 16 + i * 12, 34)}>
                {l}
              </div>
            ))}
          </div>
          <Rule frame={frame} at={b + 60} y={830} w={320} />
          <div style={{ position: "absolute", left: 100, top: 860, ...mono, ...pageIn(frame, b + 70, 24) }}>Камиля · хранительница</div>
        </AbsoluteFill>
      )}
      <Host frame={frame} host="kamilya" keys={[{ at: 0, e: "explaining" }, { at: 120, e: "soft-smile" }, { at: b, e: "hand-on-heart" }, { at: 330, e: "proud" }]} stances={[{ at: 0, s: "right" }]} />
      <Caption
        frame={frame}
        words={frame < b ? say(30, "Өчпочмак - значит три угла", 13) : say(b + 16, "Его передавали из рук в руки", 12)}
        y={1180}
        font={{ fontFamily: `${CORMORANT}, serif`, fontWeight: 600, fontSize: 48 }}
        box={{ background: PAPER, borderTop: `2px solid ${INK}`, borderBottom: `2px solid ${INK}`, padding: "10px 28px" }}
        word={(a, s) => ({ color: s ? INK : rgba(INK, 0.28), fontStyle: a ? "italic" : "normal", fontFamily: a ? `${CORMORANT_I}, serif` : undefined, textDecoration: a ? `underline ${P.vivid} 3px` : undefined, textUnderlineOffset: 8 })}
        enter={(f, at) => {
          const k = ease.outExpo(progress(f, at, at + 20));
          return { clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` };
        }}
      />
    </AbsoluteFill>
  );
};

