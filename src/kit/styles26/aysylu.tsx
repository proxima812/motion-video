import React from "react";
import { AbsoluteFill } from "remotion";
import { palette } from "../presets";
import { ease, lerp, progress, springAt, SPRING } from "../../stage/motion";
import { Blob, blurOut, Caption, GEIST, Host, rgba, say, UNBOUNDED } from "./shared";

// Aysylu - стилистка, style 2026 «Chrome & iridescent» (Y2K revival): liquid-metal type with a moving highlight,
// a holographic foil blob, glossy jelly chips, four-point sparkles, flash cuts. Palette family stays fuchsia / cherry / noir.

const P = palette("aysylu", "fuchsia");
export const AYSYLU26_FRAMES = 420;

/** liquid metal text fill; `shift` moves the highlight band */
const chrome = (shift: number): React.CSSProperties => ({
  backgroundImage: "linear-gradient(176deg, #ffffff 0%, #e9e6ef 18%, #8d889c 34%, #fdfcff 46%, #b9b4c6 58%, #4d4859 74%, #d9d5e2 88%, #ffffff 100%)",
  backgroundSize: "100% 240%",
  backgroundPosition: `0% ${shift}%`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  filter: "drop-shadow(0 2px 0 #ffffff) drop-shadow(0 18px 22px rgba(60, 20, 50, 0.28))",
});

/** glossy jelly chip (Y2K bubble button) */
const jelly = (c: string, glow: string): React.CSSProperties => ({
  borderRadius: 999,
  background: `linear-gradient(180deg, ${glow} 0%, ${c} 62%, ${c} 100%)`,
  boxShadow: [`inset 0 3px 0 rgba(255,255,255,0.65)`, `inset 0 -10px 18px ${rgba("#3a0020", 0.25)}`, `0 22px 40px -14px ${rgba(c, 0.6)}`].join(", "),
  color: "#fff",
  position: "relative",
  overflow: "hidden",
});

const Sparkle: React.FC<{ frame: number; x: number; y: number; s: number; at: number }> = ({ frame, x, y, s, at }) => {
  const t = (frame - at) / 60;
  const k = t < 0 ? 0 : Math.max(0, Math.sin(t * 3.2)) ** 2;
  return (
    <svg width={s} height={s} viewBox="0 0 40 40" style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: `scale(${0.4 + k * 0.8}) rotate(${t * 40}deg)`, opacity: k, filter: "drop-shadow(0 0 10px rgba(214,42,126,0.55))" }}>
      <path d="M20 0 C 21 14, 26 19, 40 20 C 26 21, 21 26, 20 40 C 19 26, 14 21, 0 20 C 14 19, 19 14, 20 0 Z" fill="#fff" stroke="#E79BC4" strokeWidth="1.2" />
    </svg>
  );
};

/** holographic foil: conic gradient, blurred, slowly rotating */
const Foil: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", left: 140, top: 260, width: 820, height: 820, borderRadius: "50%", background: "conic-gradient(from 0deg, #ffd1ec, #c9b8ff, #a9f0ff, #fff3c4, #ffc2de, #ffd1ec)", transform: `rotate(${frame * 0.6}deg)`, filter: "blur(70px)", opacity: 0.85 }} />
);

/** flash cut: overexposed white pulse */
const Flash: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const k = frame < at ? 0 : Math.max(0, 1 - (frame - at) / 14);
  return k > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: k * 0.95 }} /> : null;
};

/** glide in from behind a horizontal mask (the runway) */
const glide = (frame: number, at: number, from = 120): React.CSSProperties => {
  const k = ease.outExpo(progress(frame, at, at + 30));
  return { transform: `translateX(${(1 - k) * from}px)`, opacity: Math.min(1, k * 1.5) };
};

const LOOK: { t: string; c: string; g: string }[] = [
  { t: "бархат", c: P.vivid, g: "#ff9fcf" },
  { t: "золотая вышивка", c: "#C9962B", g: "#ffe6a3" },
  { t: "к белой рубашке", c: "#6B5BD6", g: "#c9c0ff" },
];

export const Aysylu26: React.FC<{ frame: number }> = ({ frame }) => {
  const b = 200;
  const hi = lerp(0, 100, ease.inOut(progress(frame, 20, 140)));
  const word = springAt(frame, 14, SPRING.snappy);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #FFF3F9 0%, #FBE7F1 55%, #F7DCEA 100%)", overflow: "hidden" }}>
      <Foil frame={frame} />
      <Blob frame={frame} x={900} y={1200} r={260} color={P.glow} opacity={0.8} />
      {/* masthead line */}
      <div style={{ position: "absolute", left: 100, right: 100, top: 200, display: "flex", justifyContent: "space-between", fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 26, letterSpacing: "0.22em", color: P.main, ...glide(frame, 4, 60) }}>
        <span>LOOK 01</span>
        <span>ТАТАР СТИЛЬ</span>
      </div>
      {frame < b + 2 ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", transform: `scale(${lerp(1.18, 1, Math.min(1, word))})`, opacity: Math.min(1, word * 1.4) }}>
            <div style={{ fontFamily: `${UNBOUNDED}, sans-serif`, fontWeight: 900, fontSize: 112, letterSpacing: "-0.04em", lineHeight: 1, ...chrome(hi) }}>ТЮБЕТЕЙКА</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", ...glide(frame, 50) }}>
            <div style={{ ...jelly(P.vivid, "#ff9fcf"), padding: "22px 52px", fontFamily: `${UNBOUNDED}, sans-serif`, fontWeight: 800, fontSize: 64, letterSpacing: "-0.02em" }}>снова в моде</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: `${GEIST}, sans-serif`, fontWeight: 500, fontSize: 40, color: rgba(P.main, 0.8), ...glide(frame, 80, -100) }}>түбәтәй · 2026</div>
        </>
      ) : (
        <AbsoluteFill style={blurOut(frame, 392)}>
          <div style={{ position: "absolute", left: 100, top: 320, fontFamily: `${UNBOUNDED}, sans-serif`, fontWeight: 900, fontSize: 104, letterSpacing: "-0.04em", lineHeight: 1, ...chrome(lerp(0, 100, progress(frame, b, b + 120))), ...glide(frame, b, 140) }}>КАК НОСИТЬ</div>
          {LOOK.map((l, i) => (
            <div key={l.t} style={{ position: "absolute", left: 100 + i * 40, top: 500 + i * 150, ...glide(frame, b + 24 + i * 14, 200) }}>
              <div style={{ ...jelly(l.c, l.g), display: "inline-flex", alignItems: "center", gap: 22, padding: "24px 46px 24px 26px", fontFamily: `${GEIST}, sans-serif`, fontWeight: 700, fontSize: 52 }}>
                <span style={{ width: 62, height: 62, borderRadius: "50%", background: "rgba(255,255,255,0.3)", border: "2px solid rgba(255,255,255,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: `${UNBOUNDED}, sans-serif`, fontSize: 30 }}>{i + 1}</span>
                {l.t}
              </div>
            </div>
          ))}
        </AbsoluteFill>
      )}
      <Sparkle frame={frame} x={170} y={370} s={70} at={30} />
      <Sparkle frame={frame} x={930} y={520} s={54} at={52} />
      <Sparkle frame={frame} x={820} y={330} s={34} at={80} />
      <Sparkle frame={frame} x={880} y={940} s={60} at={b + 40} />
      <Host frame={frame} host="aysylu" keys={[{ at: 0, e: "proud" }, { at: 110, e: "wink" }, { at: b, e: "explaining" }, { at: 320, e: "thumbs-up" }]} outline="#fff" />
      <Flash frame={frame} at={b} />
      <Caption
        frame={frame}
        words={frame < b ? say(40, "Тюбетейка снова в моде", 13) : say(b + 20, "Носим с белой рубашкой", 12)}
        y={1170}
        font={{ fontFamily: `${UNBOUNDED}, sans-serif`, fontWeight: 800, fontSize: 36, letterSpacing: "-0.01em" }}
        box={{ ...jelly("#2a1424", "#5a3a52"), padding: "18px 34px" }}
        word={(a, s) => ({ color: a ? "#ff9fcf" : s ? "#fff" : "rgba(255,255,255,0.35)", position: "relative" })}
        enter={(f, at) => glide(f, at, 80)}
      />
    </AbsoluteFill>
  );
};
