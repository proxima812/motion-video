import React from "react";
import { AbsoluteFill } from "remotion";
import { palette } from "../presets";
import { ease, lerp, progress, springAt, SPRING } from "../../stage/motion";
import { Blob, blurIn, blurOut, CAVEAT, Caption, Grain, Host, ONEST, rgba, say, Words } from "./shared";

// Alicja - подруга, style 2026 «Aurora»: a warm aurora gradient that breathes, film grain, frosted milky cards,
// handwritten notes and strokes drawn over the glass, soft blur crossfades. Palette family stays honey / terracotta / caramel.

const P = palette("alicja", "honey");
export const ALICJA26_FRAMES = 420;

const Bg: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ background: "#FFF7EC", overflow: "hidden" }}>
    <Blob frame={frame} x={180} y={380} r={420} color="#FFC98A" opacity={0.85} blur={140} drift={90} />
    <Blob frame={frame} x={920} y={620} r={380} color="#F7A27A" opacity={0.55} blur={150} drift={80} phase={2.4} />
    <Blob frame={frame} x={420} y={1120} r={460} color="#FFE3A8" opacity={0.9} blur={150} drift={70} phase={4.1} />
    <Blob frame={frame} x={860} y={1500} r={360} color="#F3C2A6" opacity={0.7} blur={140} phase={1.2} />
    <Grain frame={frame} opacity={0.2} />
  </AbsoluteFill>
);

/** frosted milky glass of Alicja: warmer and softer than Ahu's liquid glass */
const milk = (r = 48): React.CSSProperties => ({
  borderRadius: r,
  background: "rgba(255, 250, 242, 0.5)",
  backdropFilter: "blur(30px) saturate(1.3)",
  WebkitBackdropFilter: "blur(30px) saturate(1.3)",
  border: "1px solid rgba(255,255,255,0.7)",
  boxShadow: `inset 0 1px 0 rgba(255,255,255,0.9), 0 30px 70px -24px ${rgba(P.main, 0.3)}`,
});

/** hand-drawn stroke that draws itself (SVG path, pathLength 1) */
const Stroke: React.FC<{ frame: number; at: number; d: string; w: number; h: number; x: number; y: number; color?: string; width?: number; dur?: number }> = ({ frame, at, d, w, h, x, y, color = P.vivid, width = 7, dur = 26 }) => {
  const k = ease.out(progress(frame, at, at + dur));
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - k} />
    </svg>
  );
};

const Note: React.FC<{ frame: number; at: number; text: string; x: number; y: number; rot?: number; size?: number; color?: string }> = ({ frame, at, text, x, y, rot = -4, size = 58, color = P.main }) => {
  const k = progress(frame, at, at + text.length * 1.6); // written letter by letter
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, fontFamily: `${CAVEAT}, cursive`, fontWeight: 700, fontSize: size, color, whiteSpace: "nowrap", clipPath: `inset(-20% ${(1 - k) * 100}% -20% -2%)` }}>{text}</div>
  );
};

export const Alicja26: React.FC<{ frame: number }> = ({ frame }) => {
  const b = 220; // second beat: the feeling
  const swap = ease.inOut(progress(frame, b - 14, b + 10));
  const card = springAt(frame, 70, SPRING.soft);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Bg frame={frame} />
      {/* beat 1: the memory */}
      {frame < b + 10 && (
        <AbsoluteFill style={{ opacity: 1 - swap, filter: swap > 0 ? `blur(${swap * 28}px)` : undefined }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 230 }}>
            <Words
              text="Бабушка всегда звала так:"
              frame={frame}
              at={8}
              size={88}
              step={6}
              render={(w, t) => <span style={{ fontFamily: `${ONEST}, sans-serif`, fontWeight: 500, fontSize: 88, letterSpacing: "-0.035em", lineHeight: 1.05, color: "#3B2610", display: "inline-block", opacity: t, filter: t < 1 ? `blur(${(1 - t) * 20}px)` : undefined }}>{w}</span>}
            />
            <Stroke frame={frame} at={34} x={0} y={196} w={380} h={30} d="M4 18 C 90 4, 200 30, 376 10" width={8} />
          </div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 520, ...milk(56), padding: "56px 56px 140px", opacity: Math.min(1, card), transform: `translateY(${(1 - card) * 40}px) rotate(${lerp(-3, -1.2, Math.min(1, card))}deg)` }}>
            <div style={{ fontFamily: `${ONEST}, sans-serif`, fontWeight: 700, fontSize: 104, letterSpacing: "-0.04em", lineHeight: 1, color: P.main }}>Әйдә,</div>
            <div style={{ fontFamily: `${ONEST}, sans-serif`, fontWeight: 700, fontSize: 104, letterSpacing: "-0.04em", lineHeight: 1.05, color: P.main }}>чәй эчәбез!</div>
            <Note frame={frame} at={110} text="— пошли пить чай ♡" x={60} y={262} rot={-3} size={60} color={P.vivid} />
          </div>
          {/* steam doodle over the card */}
          <Stroke frame={frame} at={130} x={830} y={430} w={80} h={140} d="M20 130 C 0 100, 40 80, 20 50 C 0 20, 30 10, 24 2" color={P.vivid} width={6} dur={34} />
          <Stroke frame={frame} at={140} x={870} y={450} w={80} h={120} d="M20 110 C 0 85, 40 65, 20 40 C 4 18, 30 8, 24 2" color={rgba(P.vivid, 0.7)} width={5} dur={34} />
        </AbsoluteFill>
      )}
      {/* beat 2: the feeling */}
      {frame >= b - 4 && (
        <AbsoluteFill style={{ ...blurOut(frame, 390) }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 360, textAlign: "left" }}>
            <div style={{ fontFamily: `${ONEST}, sans-serif`, fontWeight: 500, fontSize: 96, letterSpacing: "-0.04em", lineHeight: 1.04, color: "#3B2610", marginBottom: 40, ...blurIn(frame, b, SPRING.soft, 30, 26) }}>и сразу</div>
            <div style={{ position: "relative", display: "inline-block", ...blurIn(frame, b + 10, SPRING.soft, 30, 26) }}>
              <span style={{ fontFamily: `${ONEST}, sans-serif`, fontWeight: 700, fontSize: 200, letterSpacing: "-0.06em", lineHeight: 1, color: P.vivid }}>тепло</span>
              {/* hand-drawn circle around the key word */}
              <Stroke frame={frame} at={b + 34} x={-40} y={-20} w={640} h={260} d="M120 30 C 330 -20, 610 30, 600 130 C 590 230, 260 250, 90 200 C -30 160, 10 50, 170 26" width={7} dur={36} color={P.main} />
            </div>
            <Note frame={frame} at={b + 70} text="как дома" x={380} y={330} rot={6} size={72} color={P.main} />
          </div>
        </AbsoluteFill>
      )}
      <Host frame={frame} host="alicja" keys={[{ at: 0, e: "dreamy" }, { at: 100, e: "soft-smile" }, { at: b, e: "hand-on-heart" }, { at: 320, e: "touched" }]} />
      <Caption
        frame={frame}
        words={frame < b ? say(70, "Әйдә, чәй эчәбез!", 14) : say(b + 6, "И сразу тепло, как дома", 12)}
        y={1170}
        font={{ fontFamily: `${ONEST}, sans-serif`, fontWeight: 600, fontSize: 40, letterSpacing: "-0.01em" }}
        box={{ ...milk(999), padding: "16px 32px" }}
        word={(a, s) => ({ color: a ? P.vivid : s ? "#3B2610" : "rgba(59,38,16,0.3)", filter: s ? undefined : "blur(2px)" })}
        enter={(f, at) => blurIn(f, at, SPRING.soft, 10, 16)}
      />
    </AbsoluteFill>
  );
};
