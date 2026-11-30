import React from "react";
import { AbsoluteFill } from "remotion";
import { LiquidMetal } from "@paper-design/shaders-react";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import type { SpeechProps } from "../TatAvatar";
import { ease, lerp, progress, springAt, SPRING } from "../../stage/motion";
import { GEIST, GEIST_MONO, Host, rand, rgba, say, ShaderGate, useTextImage } from "./shared";

// Kamilya - хранительница, style 2026 «Museum». World: a bright gallery hall. Signature: the lights come on over a
// glass vitrine with an engraved exhibit, the exhibition title is gold leaf (liquid-metal shader on the type),
// the camera dollies along the wall to the next exhibit. Her words leave her as audio-guide cards on a gold rail.
// Story: «раньше -> сейчас» -> moral. Palette family stays garnet / rose / olive (gold = gilding material).

const SERIF = loadCormorant("normal", { weights: ["600", "700"], subsets: ["latin", "cyrillic", "cyrillic-ext"] }).fontFamily;
const SERIF_I = loadCormorant("italic", { weights: ["500", "600"], subsets: ["latin", "cyrillic", "cyrillic-ext"] }).fontFamily;
const P = { main: "#6E1630", vivid: "#A3264B", glow: "#E7A9BA", pale: "#F9ECEF" }; // Kamilya garnet (src/kit/presets/kamilya.tsx)
export const KAMILYA26_FRAMES = 450;
const INK = "#2A1A1F";
const WALL = "#F3EEE8";
const GOLD = "#C9A04E";

const L1 = say(20, "Перед вами өчпочмак.", 12);
const L2 = say(80, "Өч значит три, почмак значит угол.");
const L3 = say(212, "Раньше рецепт не записывали.", 12);
const L4 = say(276, "Его передавали из рук в руки.");
const WORDS = [...L1, ...L2, ...L3, ...L4];
const B2 = 196; // dolly to the next exhibit

/** gold-leaf type: liquid metal shader on the text shape */
const Gilded: React.FC<{ frame: number; text: string; size: number; w: number; h: number; italic?: boolean; x: number; y: number; at: number; align?: "left" | "center" }> = ({ frame, text, size, w, h, italic, x, y, at, align = "left" }) => {
  const img = useTextImage({ lines: [text], family: italic ? SERIF_I : SERIF, weight: italic ? 600 : 700, size, w, h, color: "#000", align, italic, top: (h - size) / 2, left: 8, fit: true });
  const k = ease.out(progress(frame, at, at + 40));
  if (!img) return null;
  return (
    <ShaderGate style={{ left: x, top: y, width: w, height: h, opacity: k, clipPath: `inset(-10% ${(1 - k) * 100}% -10% -2%)`, filter: "drop-shadow(0 3px 2px rgba(90,60,20,0.35)) drop-shadow(0 12px 18px rgba(90,60,20,0.18))" }} label={`gilded ${text}`} waitImage>
      <LiquidMetal speed={0} frame={(frame / 60) * 1000 * 0.6} image={img} colorBack="#00000000" colorTint="#C08A2E" repetition={2.5} softness={0.25} shiftRed={0.25} shiftBlue={0.25} distortion={0.08} contour={0.4} angle={70} fit="contain" scale={1} width={w} height={h} />
    </ShaderGate>
  );
};

/** engraving of the exhibit, drawn line by line */
const Engraving: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const k = (a: number, d = 40) => ease.inOut(progress(frame, at + a, at + a + d));
  const tri = "M180 26 C 196 26, 206 34, 214 48 L 344 270 C 356 292, 344 312, 318 312 L 42 312 C 16 312, 4 292, 16 270 L 146 48 C 154 34, 164 26, 180 26 Z";
  const seams = ["M180 40 L 180 200", "M30 300 L 168 212", "M330 300 L 192 212"];
  return (
    <svg width="360" height="330" viewBox="0 0 360 330" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="km-tri">
          <path d={tri} />
        </clipPath>
      </defs>
      {/* hatching (shade on the right) */}
      <g clipPath="url(#km-tri)" opacity={k(30, 50)}>
        {Array.from({ length: 30 }, (_, i) => (
          <line key={i} x1={150 + i * 9} y1={0} x2={150 + i * 9 - 140} y2={330} stroke={INK} strokeWidth={1.4} opacity={0.55} />
        ))}
      </g>
      <path d={tri} pathLength={1} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="1 1" strokeDashoffset={1 - k(0, 50)} strokeLinejoin="round" />
      {seams.map((d, i) => (
        <path key={i} d={d} pathLength={1} fill="none" stroke={INK} strokeWidth={2.4} strokeDasharray="1 1" strokeDashoffset={1 - k(30 + i * 8, 30)} />
      ))}
      {/* crimps along the seams */}
      {seams.map((_, s) =>
        Array.from({ length: 9 }, (_, i) => {
          const t = 0.1 + i * 0.1;
          const [x1, y1, x2, y2] = s === 0 ? [180, 40, 180, 200] : s === 1 ? [30, 300, 168, 212] : [330, 300, 192, 212];
          const px = lerp(x1, x2, t);
          const py = lerp(y1, y2, t);
          const nx = -(y2 - y1);
          const ny = x2 - x1;
          const l = Math.hypot(nx, ny);
          return <line key={`${s}-${i}`} x1={px - (nx / l) * 7} y1={py - (ny / l) * 7} x2={px + (nx / l) * 7} y2={py + (ny / l) * 7} stroke={INK} strokeWidth={1.6} opacity={k(50 + s * 6 + i * 2, 8)} />;
        }),
      )}
      <circle cx={180} cy={206} r={13} fill={WALL} stroke={INK} strokeWidth={2.4} opacity={k(70, 14)} />
    </svg>
  );
};

/** numbered museum marker with a hairline to its note */
const Marker: React.FC<{ frame: number; at: number; n: number; x: number; y: number; note?: string; nx?: number; ny?: number }> = ({ frame, at, n, x, y, note, nx = 0, ny = 0 }) => {
  const k = Math.min(1, springAt(frame, at, SPRING.smooth));
  const line = ease.out(progress(frame, at + 4, at + 22));
  if (k <= 0) return null;
  return (
    <>
      {note && (
        <svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <line x1={x} y1={y} x2={lerp(x, x + nx, line)} y2={lerp(y, y + ny, line)} stroke={GOLD} strokeWidth={2} />
        </svg>
      )}
      <div style={{ position: "absolute", left: x - 21, top: y - 21, width: 42, height: 42, borderRadius: "50%", background: P.main, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 22, transform: `scale(${k})`, boxShadow: "0 0 0 3px #fff" }}>{n}</div>
      {note && (
        <div style={{ position: "absolute", left: x + nx + (nx >= 0 ? 10 : -10), top: y + ny - 30, transform: nx >= 0 ? undefined : "translateX(-100%)", whiteSpace: "nowrap", fontFamily: `${SERIF_I}, serif`, fontStyle: "italic", fontWeight: 600, fontSize: 44, color: INK, opacity: progress(frame, at + 14, at + 26) }}>{note}</div>
      )}
    </>
  );
};

/* ───────── speech: audio-guide cards gliding out of her along a gold rail ───────── */
const Guide: React.FC<SpeechProps> = ({ frame, words, head, headX, dirAt, size }) => (
  <>
    {words.map((w, i) => {
      const d = frame - w.f;
      const LIFE = 44;
      if (d < 0 || d > LIFE || w.w.length < 2) return null;
      const dir = dirAt(w.f, i);
      const lane = i % 3;
      const glide = ease.outExpo(Math.min(1, d / 26));
      const fade = progress(d, LIFE - 12, LIFE);
      const ox = headX(w.f) + dir * 120 * size;
      const oy = head.y + (-44 + lane * 60) * size; // along the floor line, under the plinth label
      const x = ox + dir * glide * (90 + lane * 70) * size;
      return (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: dir > 0 ? ox : x, top: oy + 28 * size, width: Math.abs(x - ox), height: 1.5, background: GOLD, opacity: 0.8 * (1 - fade) }} />
          <div style={{ position: "absolute", left: x, top: oy, transform: `translate(${dir > 0 ? 0 : -100}%, 0)`, opacity: Math.min(1, d / 6) * (1 - fade), filter: fade > 0 ? `blur(${fade * 6}px)` : undefined, background: "#FFFDF9", border: `1px solid ${rgba(GOLD, 0.9)}`, padding: `${6 * size}px ${16 * size}px ${4 * size}px`, boxShadow: "0 10px 22px -12px rgba(60,30,20,0.35)", whiteSpace: "nowrap" }}>
            <span style={{ fontFamily: `${SERIF}, serif`, fontWeight: 600, fontSize: 40 * size, lineHeight: 1, color: INK }}>{w.w}</span>
          </div>
        </React.Fragment>
      );
    })}
  </>
);

/** soft spotlight cone + pool of light + dust in the beam */
const Spot: React.FC<{ frame: number; x: number; top: number; bottom: number; w0: number; w1: number; on: number }> = ({ frame, x, top, bottom, w0, w1, on }) => (
  <>
    <div style={{ position: "absolute", left: 0, top, width: 1080, height: bottom - top, clipPath: `polygon(${x - w0 / 2}px 0, ${x + w0 / 2}px 0, ${x + w1 / 2}px 100%, ${x - w1 / 2}px 100%)`, background: "linear-gradient(180deg, rgba(255,248,232,0.95), rgba(255,246,226,0.35))", filter: "blur(18px)", opacity: on }} />
    <div style={{ position: "absolute", left: x - w1 * 0.7, top: bottom - 90, width: w1 * 1.4, height: 180, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,247,228,0.95), rgba(255,247,228,0))", opacity: on }} />
    {Array.from({ length: 26 }, (_, i) => {
      const t = frame / 60;
      const px = x + (rand(i) - 0.5) * lerp(w0, w1, rand(i + 9)) * 0.8 + Math.sin(t * 0.7 + i) * 12;
      const py = top + ((rand(i + 3) * (bottom - top) + t * (8 + rand(i + 5) * 14)) % (bottom - top));
      return <div key={i} style={{ position: "absolute", left: px, top: py, width: 3 + rand(i + 1) * 4, height: 3 + rand(i + 1) * 4, borderRadius: "50%", background: "#fff", opacity: on * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i))) }} />;
    })}
  </>
);

export const Kamilya26: React.FC<{ frame: number }> = ({ frame }) => {
  const lights = ease.inOut(progress(frame, 8, 34));
  const dolly = ease.inOut(progress(frame, B2, B2 + 46));
  const push = 1 + 0.03 * ease.inOut(progress(frame, 0, B2));
  return (
    <AbsoluteFill style={{ background: WALL, overflow: "hidden" }}>
      {/* wall light: warm gradient + floor */}
      <AbsoluteFill style={{ background: `radial-gradient(90% 55% at 70% 40%, #FBF8F3, ${WALL} 70%), linear-gradient(180deg, ${WALL}, ${WALL})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1420, bottom: 0, background: "linear-gradient(180deg, #E4DBD0, #EFE8DF 40%, #F3EEE8)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1416, height: 6, background: "linear-gradient(180deg, rgba(80,55,40,0.12), transparent)" }} />
      {/* hall 1: the vitrine (moves left with the dolly; title wall moves slower - parallax) */}
      <AbsoluteFill style={{ transform: `translateX(${-dolly * 1180}px) scale(${push})`, transformOrigin: "740px 900px", opacity: 1 - dolly * 0.9 }}>
        <Gilded frame={frame} text="Өчпочмак" size={196} w={1000} h={290} x={56} y={170} at={14} />
        <div style={{ position: "absolute", left: 104, top: 470, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 24, letterSpacing: "0.22em", color: rgba(INK, 0.65), opacity: progress(frame, 30, 44) }}>ЗАЛ 3 · ТАТАРСКАЯ КУХНЯ</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${-dolly * 1080}px)` }}>
        <Spot frame={frame} x={740} top={0} bottom={1150} w0={200} w1={520} on={lights} />
        {/* plinth */}
        <div style={{ position: "absolute", left: 490, top: 1180, width: 500, height: 240, background: "linear-gradient(180deg, #FFFDFA, #EDE5DB)", boxShadow: "inset 0 2px 0 #fff, 0 30px 50px -30px rgba(60,40,30,0.4)" }} />
        {/* label card */}
        <div style={{ position: "absolute", left: 540, top: 1222, width: 400, padding: "20px 26px", background: "#fff", boxShadow: "0 8px 20px -12px rgba(60,40,30,0.4)", opacity: progress(frame, 40, 56) }}>
          <div style={{ fontFamily: `${SERIF}, serif`, fontWeight: 700, fontSize: 46, lineHeight: 1, color: P.main }}>Өчпочмак</div>
          <div style={{ marginTop: 10, fontFamily: `${GEIST}, sans-serif`, fontWeight: 500, fontSize: 22, color: INK }}>тесто · мясо · лук · картофель</div>
          <div style={{ marginTop: 8, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 18, letterSpacing: "0.12em", color: rgba(INK, 0.55) }}>ИНВ. № 1 · ЗАЛ 3</div>
        </div>
        {/* the glass case */}
        <div style={{ position: "absolute", left: 500, top: 622, width: 480, height: 18, background: "linear-gradient(180deg, #F7F4F0, #D9D1C7)", boxShadow: "0 2px 0 rgba(0,0,0,0.05)" }} />
        <div style={{ position: "absolute", left: 506, top: 640, width: 468, height: 540, overflow: "hidden", background: "rgba(255,255,255,0.14)", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.9), inset 0 0 60px rgba(255,255,255,0.45)" }}>
          <div style={{ position: "absolute", left: 68, top: 150 }}>
            <Engraving frame={frame} at={28} />
          </div>
          <div style={{ position: "absolute", left: 150, top: 480, width: 170, height: 60, background: "linear-gradient(180deg, #FBF8F4, #E3DACE)" }} />
          {/* reflections on the glass (sweep when the light comes on) */}
          <div style={{ position: "absolute", top: -200, bottom: -200, width: 90, left: lerp(-160, 520, ease.inOut(progress(frame, 16, 70))), transform: "rotate(18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)" }} />
          <div style={{ position: "absolute", top: -100, bottom: -100, width: 34, left: 380, transform: "rotate(18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)" }} />
        </div>
        {/* annotations: three corners */}
        <Marker frame={frame} at={L2[0].f} n={1} x={754} y={810} note="өч = три" nx={110} ny={-60} />
        <Marker frame={frame} at={L2[3].f} n={2} x={596} y={1104} />
        <Marker frame={frame} at={L2[3].f + 4} n={3} x={912} y={1104} note="почмак = угол" nx={-10} ny={70} />
      </AbsoluteFill>
      {/* hall 2: the recipe that was never written */}
      {dolly > 0 && (
        <AbsoluteFill style={{ transform: `translateX(${(1 - dolly) * 1080}px)` }}>
          <Spot frame={frame} x={700} top={0} bottom={1170} w0={200} w1={560} on={ease.inOut(progress(frame, B2 + 30, B2 + 60))} />
          <div style={{ position: "absolute", left: 100, right: 80, top: 210, fontFamily: `${SERIF_I}, serif`, fontStyle: "italic", fontWeight: 600, fontSize: 88, lineHeight: 1, color: P.main, opacity: progress(frame, L4[0].f - 4, L4[0].f + 10) }}>«Его передавали</div>
          <Gilded frame={frame} text="из рук в руки»" size={118} w={900} h={170} x={86} y={300} at={L4[3].f - 4} italic />
          {/* empty gilt frame */}
          <div style={{ position: "absolute", left: 440, top: 560, width: 520, height: 600, padding: 22, background: "linear-gradient(135deg, #F1D58E, #B8893A 40%, #F6DE9C 60%, #A67A30)", boxShadow: "0 30px 50px -26px rgba(60,40,30,0.5)", opacity: progress(frame, B2 + 20, B2 + 40) }}>
            <div style={{ width: "100%", height: "100%", background: "#F8F4EE", boxShadow: "inset 0 0 0 2px rgba(150,110,40,0.5), inset 0 10px 30px rgba(60,40,30,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: `${SERIF_I}, serif`, fontStyle: "italic", fontWeight: 500, fontSize: 40, color: rgba(INK, 0.35), textAlign: "center", lineHeight: 1.15 }}>
                здесь мог быть
                <br />
                рецепт
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 470, top: 1190, width: 460, padding: "16px 22px", background: "#fff", boxShadow: "0 8px 20px -12px rgba(60,40,30,0.4)", opacity: progress(frame, L3[2].f, L3[2].f + 14) }}>
            <div style={{ fontFamily: `${SERIF}, serif`, fontWeight: 700, fontSize: 36, lineHeight: 1, color: P.main }}>Рецепт өчпочмака</div>
            <div style={{ marginTop: 8, fontFamily: `${GEIST}, sans-serif`, fontWeight: 500, fontSize: 22, color: INK }}>не записан · передан по памяти</div>
          </div>
        </AbsoluteFill>
      )}
      {/* lights off -> on */}
      <AbsoluteFill style={{ background: "rgba(40,25,20,0.32)", opacity: 1 - lights, pointerEvents: "none" }} />
      <Host frame={frame} host="kamilya" words={WORDS} speech={Guide} keys={[{ at: 0, e: "soft-smile" }, { at: L1[0].f, e: "point-right" }, { at: L2[0].f, e: "explaining" }, { at: L3[0].f, e: "pensive" }, { at: L4[0].f, e: "hand-on-heart" }, { at: L4[5].f + 10, e: "proud" }]} />
    </AbsoluteFill>
  );
};

/* ───────── exports for reels (relay look: src/kit/styles26/look.ts) ───────── */
/** her world: a bright gallery wall and floor */
export const KamilyaWorld: React.FC<{ frame: number }> = () => (
  <AbsoluteFill style={{ background: WALL }}>
    <AbsoluteFill style={{ background: `radial-gradient(90% 55% at 60% 38%, #FBF8F3, ${WALL} 70%)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, bottom: 0, background: "linear-gradient(180deg, #E4DBD0, #EFE8DF 40%, #F3EEE8)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1416, height: 6, background: "linear-gradient(180deg, rgba(80,55,40,0.12), transparent)" }} />
  </AbsoluteFill>
);
export { Gilded, Marker, Spot, Engraving as PastryEngraving };
export const KamilyaSpeech = Guide;
export const KAMILYA = { P, INK, WALL, GOLD, SERIF, SERIF_I };
/** scene transition: a slow museum dissolve */
export const kamilyaScene = (frame: number, [a, b]: readonly [number, number]): React.CSSProperties => {
  const i = a === 0 ? 1 : ease.inOut(progress(frame, a - 6, a + 22));
  const o = ease.inOut(progress(frame, b - 6, b + 18));
  if (i <= 0 || o >= 1) return { opacity: 0 };
  const blur = (1 - i) * 8 + o * 8;
  return { opacity: Math.min(i, 1 - o), filter: blur > 0.2 ? `blur(${blur}px)` : undefined };
};
/** gold text without a shader (dates, small gilded words) */
/** (put blurIn / other filters on a wrapper: this style carries its own drop-shadow) */
export const goldText: React.CSSProperties = { color: "transparent", backgroundImage: "linear-gradient(180deg, #E2B55E 0%, #A8742A 48%, #D6A445 66%, #7A5216 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", filter: "drop-shadow(0 2px 1px rgba(90,60,20,0.3))" };

/** line art that draws itself (engraving): closed `shape` gets hatching inside, `lines` are drawn after it */
export const LineArt: React.FC<{ frame: number; at: number; w: number; h: number; shape: string; lines?: string[]; hatch?: number; dur?: number; id: string; stroke?: number }> = ({ frame, at, w, h, shape, lines = [], hatch = 0.5, dur = 50, id, stroke = 4 }) => {
  const k = (a: number, d = dur) => ease.inOut(progress(frame, at + a, at + a + d));
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
      <defs>
        <clipPath id={`la-${id}`}>
          <path d={shape} />
        </clipPath>
      </defs>
      {hatch > 0 && (
        <g clipPath={`url(#la-${id})`} opacity={k(dur * 0.5, dur)}>
          {Array.from({ length: Math.ceil((w + h) / 9) }, (_, i) => (
            <line key={i} x1={w * 0.45 + i * 9} y1={0} x2={w * 0.45 + i * 9 - h * 0.45} y2={h} stroke={INK} strokeWidth={1.4} opacity={hatch} />
          ))}
        </g>
      )}
      <path d={shape} pathLength={1} fill="none" stroke={INK} strokeWidth={stroke} strokeDasharray="1 1" strokeDashoffset={1 - k(0)} strokeLinejoin="round" strokeLinecap="round" />
      {lines.map((d, i) => (
        <path key={i} d={d} pathLength={1} fill="none" stroke={INK} strokeWidth={stroke * 0.6} strokeDasharray="1 1" strokeDashoffset={1 - k(dur * 0.4 + i * 6, dur * 0.6)} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
};
/** engravings for exhibits (shape = closed outline, lines = details); boxes w x h */
export const ENGRAVING: Record<string, { w: number; h: number; shape: string; lines: string[] }> = {
  mountains: {
    w: 460,
    h: 240,
    shape: "M0 220 L 64 128 L 104 160 L 168 58 L 222 128 L 276 84 L 338 150 L 380 118 L 460 220 Z",
    lines: ["M168 58 L 156 150", "M276 84 L 290 160", "M64 128 L 76 190", "M380 118 L 372 180", "M0 220 L 460 220", "M150 80 L 182 74", "M262 102 L 292 98"],
  },
  wolf: {
    w: 360,
    h: 330,
    shape: "M70 316 C 58 240, 70 180, 100 140 L 92 52 L 142 110 C 172 98, 204 96, 232 104 L 314 150 C 334 160, 336 180, 318 186 L 262 194 C 250 212, 236 224, 214 230 C 202 262, 198 290, 202 316 Z",
    lines: ["M100 74 L 132 116", "M196 128 C 206 120, 220 122, 228 132 C 216 136, 206 136, 196 128 Z", "M318 156 C 328 160, 332 168, 324 176", "M316 186 C 290 190, 270 188, 254 180", "M112 206 L 132 236", "M124 256 L 146 276", "M156 214 L 166 246", "M232 104 C 250 120, 262 136, 270 150"],
  },
  medal: {
    w: 320,
    h: 320,
    shape: "M160 10 C 243 10, 310 77, 310 160 C 310 243, 243 310, 160 310 C 77 310, 10 243, 10 160 C 10 77, 77 10, 160 10 Z",
    lines: ["M160 40 C 226 40, 280 94, 280 160 C 280 226, 226 280, 160 280 C 94 280, 40 226, 40 160 C 40 94, 94 40, 160 40 Z", "M70 230 C 60 190, 62 140, 84 104", "M250 230 C 260 190, 258 140, 236 104", "M74 200 L 58 192 M70 170 L 54 160 M74 140 L 60 128", "M246 200 L 262 192 M250 170 L 266 160 M246 140 L 260 128"],
  },
};
/** museum wall label: title in serif, lines in small sans, mono inventory line */
export const WallLabel: React.FC<{ frame: number; at: number; x: number; y: number; w?: number; title: string; lines?: string[]; inv?: string }> = ({ frame, at, x, y, w = 420, title, lines = [], inv }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, padding: "20px 26px", background: "#fff", boxShadow: "0 8px 20px -12px rgba(60,40,30,0.4)", opacity: progress(frame, at, at + 16) }}>
    <div style={{ fontFamily: `${SERIF}, serif`, fontWeight: 700, fontSize: 44, lineHeight: 1, color: P.main }}>{title}</div>
    {lines.map((l) => (
      <div key={l} style={{ marginTop: 10, fontFamily: `${GEIST}, sans-serif`, fontWeight: 500, fontSize: 24, lineHeight: 1.2, color: INK }}>{l}</div>
    ))}
    {inv && <div style={{ marginTop: 8, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 18, letterSpacing: "0.12em", color: rgba(INK, 0.55) }}>{inv}</div>}
  </div>
);
/** glass vitrine on a plinth; children = the exhibit inside (absolute, in the glass box) */
export const Vitrine: React.FC<{ frame: number; x: number; y: number; w: number; h: number; plinth?: number; sweepAt?: number; children?: React.ReactNode }> = ({ frame, x, y, w, h, plinth = 220, sweepAt = 0, children }) => (
  <>
    <div style={{ position: "absolute", left: x - 16, top: y + h, width: w + 32, height: plinth, background: "linear-gradient(180deg, #FFFDFA, #EDE5DB)", boxShadow: "inset 0 2px 0 #fff, 0 30px 50px -30px rgba(60,40,30,0.4)" }} />
    <div style={{ position: "absolute", left: x - 6, top: y - 18, width: w + 12, height: 18, background: "linear-gradient(180deg, #F7F4F0, #D9D1C7)" }} />
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", background: "rgba(255,255,255,0.14)", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.9), inset 0 0 60px rgba(255,255,255,0.45)" }}>
      {children}
      <div style={{ position: "absolute", top: -200, bottom: -200, width: 90, left: lerp(-160, w + 60, ease.inOut(progress(frame, sweepAt, sweepAt + 54))), transform: "rotate(18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)" }} />
      <div style={{ position: "absolute", top: -100, bottom: -100, width: 34, left: w * 0.8, transform: "rotate(18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)" }} />
    </div>
  </>
);
/** gilt picture frame; children inside the passe-partout */
export const GiltFrame: React.FC<{ frame: number; at: number; x: number; y: number; w: number; h: number; children?: React.ReactNode }> = ({ frame, at, x, y, w, h, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, padding: 20, background: "linear-gradient(135deg, #F1D58E, #B8893A 40%, #F6DE9C 60%, #A67A30)", boxShadow: "0 30px 50px -26px rgba(60,40,30,0.5)", opacity: progress(frame, at, at + 20) }}>
    <div style={{ position: "relative", width: "100%", height: "100%", background: "#F8F4EE", boxShadow: "inset 0 0 0 2px rgba(150,110,40,0.5), inset 0 10px 30px rgba(60,40,30,0.18)", overflow: "hidden" }}>{children}</div>
  </div>
);
