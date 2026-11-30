import React from "react";
import { AbsoluteFill } from "remotion";
import { ImageDithering } from "@paper-design/shaders-react";
import type { SpeechProps } from "../TatAvatar";
import { ease, lerp, progress, springAt, SPRING } from "../../stage/motion";
import { blurIn, GEIST, GEIST_MONO, Host, rand, rgba, say, ShaderGate, useCanvasImage } from "./shared";

// Chulpan - исследовательница, style 2026 «X-ray of a word». World: a scanner bed with rulers.
// Signature: a loupe slides over the giant word and shows its x-ray inside - the roots, their meanings and sounds;
// evidence is scanned in 1-bit dither; her words decode out of noise. Story: question -> evidence -> discovery.
// Palette family stays teal / slate / lagoon.

const P = { main: "#0B5563", vivid: "#0E9AAE", glow: "#A6E2EA", pale: "#EBF8FA" }; // Chulpan teal (src/kit/presets/chulpan.tsx)
export const CHULPAN26_FRAMES = 420;
const INK = "#0C2A31";
const XRAY = "#08323B";
const BED = "#F2F6F7";

const L1 = say(14, "Почему праздник называется сабантуй?");
const L2 = say(80, "Сабан значит плуг,", 12);
const L3 = say(122, "а туй значит праздник.", 12);
const L4 = say(190, "Праздник после весенних полевых работ.");
const L5 = say(306, "Праздник плуга. Красиво, правда?", 13);
const WORDS = [...L1, ...L2, ...L3, ...L4, ...L5];
const B2 = 176;
const B3 = 292;
const WORD = { left: 96, top: 720, size: 170 };
const NOISE = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789#%&";

/** letters that scramble and settle left to right */
const decode = (text: string, d: number, seed: number, speed = 1.3) =>
  text
    .split("")
    .map((ch, c) => (ch === " " || d > 4 + c * speed ? ch : NOISE[Math.floor(rand(seed + c * 13 + Math.floor(d / 2) * 7) * NOISE.length)]))
    .join("");

/* ───────── scanner bed: rulers, grid, crop marks ───────── */
const Bed: React.FC = () => (
  <AbsoluteFill style={{ background: BED }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${rgba(P.main, 0.05)} 1px, transparent 1px), linear-gradient(90deg, ${rgba(P.main, 0.05)} 1px, transparent 1px)`, backgroundSize: "120px 120px", backgroundPosition: "60px 30px" }} />
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 49 }, (_, i) => {
        const x = 60 + i * 20;
        const big = i % 5 === 0;
        return <line key={`t${i}`} x1={x} y1={150} x2={x} y2={150 + (big ? 18 : 9)} stroke={rgba(INK, 0.5)} strokeWidth={big ? 2 : 1} />;
      })}
      {Array.from({ length: 10 }, (_, i) => (
        <text key={`n${i}`} x={60 + i * 100 + 4} y={190} fontFamily="monospace" fontSize={16} fill={rgba(INK, 0.45)}>
          {i * 10}
        </text>
      ))}
      {Array.from({ length: 56 }, (_, i) => {
        const y = 150 + i * 20;
        const big = i % 5 === 0;
        return <line key={`v${i}`} x1={40} y1={y} x2={40 + (big ? 18 : 9)} y2={y} stroke={rgba(INK, 0.5)} strokeWidth={big ? 2 : 1} />;
      })}
      {[
        [80, 150],
        [1000, 150],
      ].map(([x, y], i) => (
        <g key={i} stroke={P.vivid} strokeWidth={2}>
          <line x1={x - 14} y1={y} x2={x + 14} y2={y} />
          <line x1={x} y1={y - 14} x2={x} y2={y + 14} />
          <circle cx={x} cy={y} r={7} fill="none" />
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);

/** the giant word; `xray` draws its inside (roots, meanings, sounds) */
const Word: React.FC<{ frame: number; xray?: boolean }> = ({ frame, xray }) => {
  const d = frame - 6;
  const txt = d < 0 ? "" : decode("САБАНТУЙ", d, 5, 2.2);
  const part = (s: string, from: number) => txt.slice(from, from + s.length);
  const face: React.CSSProperties = xray
    ? { color: "transparent", WebkitTextStroke: `2.5px ${P.glow}`, textShadow: `0 0 18px ${rgba(P.vivid, 0.9)}` }
    : { color: INK };
  const label = (top: string, big: string, ipa: string, at: number): React.ReactNode =>
    xray && (
      <div style={{ position: "absolute", left: "50%", top: WORD.size * 0.98, transform: "translateX(-50%)", textAlign: "center", whiteSpace: "nowrap", opacity: progress(frame, at - 10, at) }}>
        <div style={{ fontFamily: `${GEIST_MONO}, monospace`, fontSize: 22, letterSpacing: "0.14em", color: rgba(P.glow, 0.8) }}>{top}</div>
        <div style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 54, letterSpacing: "-0.03em", lineHeight: 1.05, color: "#fff", WebkitTextStroke: "0px", textShadow: `0 0 14px ${rgba(P.vivid, 0.8)}` }}>{big}</div>
        <div style={{ fontFamily: `${GEIST_MONO}, monospace`, fontSize: 26, color: P.glow, WebkitTextStroke: "0px", textShadow: "none" }}>{ipa}</div>
      </div>
    );
  return (
    <div style={{ position: "absolute", left: WORD.left, top: WORD.top, display: "flex", alignItems: "flex-start", fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: WORD.size, letterSpacing: "-0.045em", lineHeight: 1, ...face }}>
      <span style={{ position: "relative" }}>
        {part("САБАН", 0)}
        {label("САБАН · СУЩ.", "плуг", "/sɑˈbɑn/", L2[2].f)}
      </span>
      <span style={{ position: "relative", width: 0 }}>{xray && <div style={{ position: "absolute", left: 2, top: -60, height: WORD.size + 260, borderLeft: `3px dashed ${P.vivid}`, WebkitTextStroke: "0px" }} />}</span>
      <span style={{ position: "relative", marginLeft: xray ? 0 : 0 }}>
        {part("ТУЙ", 5)}
        {label("ТУЙ · СУЩ.", "праздник", "/tuj/", L3[3].f)}
      </span>
    </div>
  );
};

/** the x-ray world inside the loupe */
const XrayLayer: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ background: XRAY }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${rgba(P.glow, 0.12)} 1px, transparent 1px), linear-gradient(90deg, ${rgba(P.glow, 0.12)} 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
    <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 5px)` }} />
    <Word frame={frame} xray />
  </AbsoluteFill>
);

/** the loupe: a glass disc with a metal ring, ticks and a handle; inside - the x-ray */
const Loupe: React.FC<{ frame: number; cx: number; cy: number; on: number }> = ({ frame, cx, cy, on }) => {
  const R = 190;
  if (on <= 0) return null;
  const zoom = 1.18;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: Math.min(1, on), transform: `scale(${lerp(0.7, 1, Math.min(1, on))})`, transformOrigin: `${cx}px ${cy}px` }}>
      {/* handle */}
      <div style={{ position: "absolute", left: cx + R * 0.62, top: cy + R * 0.62, width: 56, height: 230, borderRadius: 28, background: `linear-gradient(90deg, ${P.main}, #137487 45%, ${P.main})`, transform: "rotate(-45deg)", transformOrigin: "28px 0px", boxShadow: "0 24px 30px -16px rgba(0,30,40,0.5)" }} />
      <div style={{ position: "absolute", left: cx - R, top: cy - R, width: R * 2, height: R * 2, borderRadius: "50%", overflow: "hidden", boxShadow: "0 30px 60px -20px rgba(0,30,40,0.45)" }}>
        <div style={{ position: "absolute", left: -(cx - R), top: -(cy - R), width: 1080, height: 1920, transform: `scale(${zoom})`, transformOrigin: `${cx}px ${cy}px` }}>
          <XrayLayer frame={frame} />
        </div>
        {/* glare */}
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(60% 40% at 30% 22%, rgba(255,255,255,0.28), rgba(255,255,255,0) 70%)" }} />
      </div>
      <svg width={R * 2 + 40} height={R * 2 + 40} style={{ position: "absolute", left: cx - R - 20, top: cy - R - 20, overflow: "visible" }}>
        <defs>
          <linearGradient id="ch-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E9F7F9" />
            <stop offset="0.45" stopColor={P.vivid} />
            <stop offset="1" stopColor={P.main} />
          </linearGradient>
        </defs>
        <circle cx={R + 20} cy={R + 20} r={R + 6} fill="none" stroke="url(#ch-ring)" strokeWidth={16} />
        <circle cx={R + 20} cy={R + 20} r={R - 8} fill="none" stroke={rgba(P.glow, 0.7)} strokeWidth={6} strokeDasharray="2 14" />
        <line x1={R + 20 - 22} y1={R + 20} x2={R + 20 + 22} y2={R + 20} stroke={rgba(P.glow, 0.6)} strokeWidth={2} />
        <line x1={R + 20} y1={R + 20 - 22} x2={R + 20} y2={R + 20 + 22} stroke={rgba(P.glow, 0.6)} strokeWidth={2} />
      </svg>
      <div style={{ position: "absolute", left: cx - R, top: cy - R - 58, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 22, letterSpacing: "0.14em", color: P.main }}>X-RAY ×{zoom.toFixed(2)}</div>
    </div>
  );
};

/** evidence: a field after sowing, drawn on canvas and scanned as 1-bit dither */
const Specimen: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const field = useCanvasImage("chulpan-field", 440, 280, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.45);
    sky.addColorStop(0, "#ffffff");
    sky.addColorStop(1, "#cfcfcf");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(w * 0.72, h * 0.3, 0, w * 0.72, h * 0.3, 60);
    sun.addColorStop(0, "#101010");
    sun.addColorStop(0.5, "#505050");
    sun.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#9a9a9a";
    ctx.fillRect(0, h * 0.45, w, h * 0.55);
    // furrows towards the vanishing point
    const vx = w * 0.42;
    const vy = h * 0.45;
    for (let i = -14; i <= 14; i++) {
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx + i * 46, h);
      ctx.lineTo(vx + i * 46 + 22, h);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? "#2a2a2a" : "#6a6a6a";
      ctx.fill();
    }
    const haze = ctx.createLinearGradient(0, h * 0.45, 0, h * 0.62);
    haze.addColorStop(0, "rgba(220,220,220,0.9)");
    haze.addColorStop(1, "rgba(220,220,220,0)");
    ctx.fillStyle = haze;
    ctx.fillRect(0, h * 0.45, w, h * 0.2);
  });
  const k = springAt(frame, at, SPRING.smooth);
  const scan = ease.inOut(progress(frame, at + 8, at + 70));
  const CW = 880;
  const IH = 520;
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 100, top: 480, width: CW, opacity: Math.min(1, k), transform: `translateY(${(1 - Math.min(1, k)) * 50}px)` }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: `${GEIST_MONO}, monospace`, fontSize: 22, letterSpacing: "0.14em", color: INK, marginBottom: 12 }}>
        <span>ОБРАЗЕЦ 02 · ПАШНЯ</span>
        <span style={{ color: P.vivid }}>SCAN {Math.round(scan * 100)}%</span>
      </div>
      <div style={{ position: "relative", width: CW, height: IH, background: "#fff", boxShadow: `0 0 0 1.5px ${rgba(P.main, 0.25)}, 0 30px 50px -30px ${rgba(P.main, 0.5)}`, overflow: "hidden" }}>
        {field && (
          <ShaderGate style={{ left: 0, top: 0, width: CW, height: IH }} label="chulpan dither">
            <ImageDithering speed={0} frame={0} image={field} colorBack={P.pale} colorFront={P.main} colorHighlight={P.vivid} type="8x8" size={3} colorSteps={2} originalColors={false} fit="cover" scale={1} width={CW} height={IH} />
          </ShaderGate>
        )}
        {/* not scanned yet */}
        <div style={{ position: "absolute", left: 0, right: 0, top: scan * IH, bottom: 0, background: "#fff" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: scan * IH - 2, height: 4, background: P.vivid, boxShadow: `0 0 26px 8px ${rgba(P.vivid, 0.45)}`, opacity: scan < 1 ? 1 : 0 }} />
        {/* numbered findings */}
        {[
          { n: 1, x: 300, y: 430, t: "пашня = сабан", at: L4[3].f },
          { n: 2, x: 640, y: 150, t: "весна", at: L4[2].f },
        ].map((m) => {
          const s = Math.min(1, springAt(frame, m.at, SPRING.snappy));
          return (
            <div key={m.n} style={{ position: "absolute", left: m.x, top: m.y, transform: `scale(${s})`, transformOrigin: "0 0", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: P.vivid, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 22, boxShadow: "0 0 0 4px #fff" }}>{m.n}</div>
              <div style={{ background: "#fff", padding: "6px 14px", fontFamily: `${GEIST_MONO}, monospace`, fontSize: 24, color: INK }}>{m.t}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ───────── speech: every word decodes out of noise next to her ───────── */
const Decode: React.FC<SpeechProps> = ({ frame, words, head, headX, dirAt, size }) => (
  <>
    {words.map((w, i) => {
      const d = frame - w.f;
      const LIFE = 34;
      if (d < 0 || d > LIFE || w.w.length < 2) return null;
      const dir = dirAt(w.f, i);
      const lane = (i * 37) % 3;
      const fly = ease.outExpo(Math.min(1, d / 18));
      const fade = progress(d, LIFE - 10, LIFE);
      const hx = headX(w.f);
      const x = hx + dir * (110 + fly * (180 + lane * 36)) * size;
      const y = head.y - (20 + fly * (40 + lane * 52)) * size;
      const txt = decode(w.w, d, i * 31, 1.1);
      return (
        <React.Fragment key={i}>
          {/* pixels streaming from her to the word */}
          {d < 14 &&
            Array.from({ length: 6 }, (_, k) => {
              const t = Math.min(1, (d + k * 1.5) / 14);
              return <div key={k} style={{ position: "absolute", left: lerp(hx + dir * 60 * size, x, t) + (rand(i + k) - 0.5) * 30, top: lerp(head.y, y, t) + (rand(i * 3 + k) - 0.5) * 30, width: 8 * size, height: 8 * size, background: k % 2 ? P.vivid : P.main, opacity: 1 - t }} />;
            })}
          <div style={{ position: "absolute", left: x, top: y, transform: `translate(${dir > 0 ? 0 : -100}%, -50%)`, opacity: Math.min(1, d / 4) * (1 - fade), display: "flex", alignItems: "center", gap: 8 * size, background: "#fff", border: `1.5px solid ${rgba(P.main, 0.25)}`, padding: `${6 * size}px ${14 * size}px`, boxShadow: `0 14px 26px -16px ${rgba(P.main, 0.55)}`, whiteSpace: "nowrap" }}>
            <span style={{ fontFamily: `${GEIST_MONO}, monospace`, fontWeight: 500, fontSize: 34 * size, color: d > 4 + w.w.length * 1.1 ? INK : P.vivid }}>{txt}</span>
            {d < 4 + w.w.length * 1.1 && <span style={{ width: 14 * size, height: 30 * size, background: P.vivid }} />}
          </div>
        </React.Fragment>
      );
    })}
  </>
);

export const Chulpan26: React.FC<{ frame: number }> = ({ frame }) => {
  const toB2 = ease.inOut(progress(frame, B2 - 6, B2 + 14));
  const toB3 = ease.inOut(progress(frame, B3 - 6, B3 + 14));
  const lx = lerp(372, 800, ease.inOut(progress(frame, L2[2].f + 12, L3[1].f)));
  const loupeOn = springAt(frame, L2[0].f - 14, SPRING.smooth) * (1 - toB2);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Bed />
      {/* beat 1: the question and the word under the loupe */}
      {toB2 < 1 && (
        <AbsoluteFill style={{ opacity: 1 - toB2, filter: toB2 > 0 ? `blur(${toB2 * 14}px)` : undefined }}>
          <div style={{ position: "absolute", left: 100, top: 240, ...blurIn(frame, 4, SPRING.snappy, 14, 8), fontFamily: `${GEIST_MONO}, monospace`, fontSize: 24, letterSpacing: "0.14em", color: P.vivid }}>ВОПРОС 01 · ЭТИМОЛОГИЯ</div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 290, fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 80, letterSpacing: "-0.045em", lineHeight: 1.02, color: INK, ...blurIn(frame, 10) }}>Почему праздник называется так?</div>
          <Word frame={frame} />
          <Loupe frame={frame} cx={lx} cy={WORD.top + WORD.size * 0.95} on={loupeOn} />
        </AbsoluteFill>
      )}
      {/* beat 2: evidence */}
      {toB2 > 0 && toB3 < 1 && (
        <AbsoluteFill style={{ opacity: toB2 * (1 - toB3), filter: toB3 > 0 ? `blur(${toB3 * 14}px)` : undefined }}>
          <div style={{ position: "absolute", left: 100, top: 240, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 24, letterSpacing: "0.14em", color: P.vivid }}>ДОКАЗАТЕЛЬСТВО</div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 290, fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 68, letterSpacing: "-0.045em", lineHeight: 1.02, color: INK }}>Конец весенних полевых работ</div>
          <Specimen frame={frame} at={B2 + 6} />
        </AbsoluteFill>
      )}
      {/* beat 3: discovery */}
      {toB3 > 0 && (
        <AbsoluteFill style={{ opacity: toB3 }}>
          <div style={{ position: "absolute", left: 100, top: 300, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 24, letterSpacing: "0.14em", color: P.vivid }}>ВЫВОД 01 ✓</div>
          <div style={{ position: "absolute", left: 100, top: 360, display: "flex", alignItems: "center", gap: 26, fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: 110, letterSpacing: "-0.05em", lineHeight: 1 }}>
            <span style={{ background: XRAY, color: P.glow, padding: "10px 26px", ...blurIn(frame, B3 + 4, SPRING.snappy) }}>САБАН</span>
            <span style={{ color: P.vivid, ...blurIn(frame, B3 + 10, SPRING.snappy) }}>+</span>
            <span style={{ background: XRAY, color: P.glow, padding: "10px 26px", ...blurIn(frame, B3 + 16, SPRING.snappy) }}>ТУЙ</span>
          </div>
          <div style={{ position: "absolute", left: 100, top: 560, fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: 150, letterSpacing: "-0.06em", lineHeight: 0.95, color: "transparent", backgroundImage: `linear-gradient(180deg, ${P.vivid}, ${P.main})`, WebkitBackgroundClip: "text", backgroundClip: "text", ...blurIn(frame, L5[0].f - 2, SPRING.snappy, 30, 16) }}>
            праздник
            <br />
            плуга
          </div>
          <div style={{ position: "absolute", left: 100, top: 880, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 28, color: INK, ...blurIn(frame, L5[2].f) }}>= конец весенних полевых работ</div>
        </AbsoluteFill>
      )}
      <Host frame={frame} host="chulpan" words={WORDS} speech={Decode} keys={[{ at: 0, e: "curious" }, { at: L2[0].f, e: "thinking" }, { at: L3[0].f, e: "inspired" }, { at: L4[0].f, e: "explaining" }, { at: L5[0].f, e: "delighted" }]} />
    </AbsoluteFill>
  );
};

/* ───────── exports for reels (relay look: src/kit/styles26/look.ts) ───────── */
export const ChulpanWorld: React.FC<{ frame: number }> = () => <Bed />;
export const ChulpanSpeech = Decode;
export const CHULPAN = { P, INK, XRAY, BED };
export { decode };
/** scene transition: the scanner reveals the scene from the top down; out - a quick fade */
export const chulpanScene = (frame: number, [a, b]: readonly [number, number]): React.CSSProperties => {
  const i = a === 0 ? 1 : ease.inOut(progress(frame, a - 2, a + 22));
  const o = progress(frame, b - 2, b + 10);
  if (i <= 0 || o >= 1) return { opacity: 0 };
  return { clipPath: i < 1 ? `inset(-2% -2% ${(1 - i) * 100}% -2%)` : undefined, opacity: 1 - o, filter: i < 1 ? `brightness(${1 + (1 - i) * 0.15})` : undefined };
};

export type XPart = { text: string; xray?: string; top?: string; big?: string; ipa?: string; at?: number };
/** a word split into parts; xray = its inside (other letters, roots, meanings, sounds) for the loupe layer */
export const XrayText: React.FC<{ frame: number; parts: XPart[]; left: number; top: number; size: number; from: number; xray?: boolean; center?: boolean }> = ({ frame, parts, left, top, size, from, xray, center }) => {
  const d = frame - from;
  const face: React.CSSProperties = xray ? { color: "transparent", WebkitTextStroke: `2.5px ${P.glow}`, textShadow: `0 0 18px ${rgba(P.vivid, 0.9)}` } : { color: INK };
  let shift = 0;
  return (
    <div style={{ position: "absolute", left: center ? 0 : left, right: center ? 0 : undefined, top, display: "flex", justifyContent: center ? "center" : "flex-start", alignItems: "flex-start", fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: size, letterSpacing: "-0.045em", lineHeight: 1, ...face }}>
      {parts.map((p, i) => {
        const txt = xray ? p.xray ?? p.text : p.text;
        const shown = d < 0 ? "" : decode(txt, d - shift * 2.2, 5 + i * 17, 2.2);
        shift += p.text.length;
        return (
          <React.Fragment key={i}>
            {i > 0 && <span style={{ position: "relative", width: 0 }}>{xray && <div style={{ position: "absolute", left: 2, top: -50, height: size + 230, borderLeft: `3px dashed ${P.vivid}` }} />}</span>}
            <span style={{ position: "relative" }}>
              {shown}
              {xray && (p.top || p.big || p.ipa) && (
                <div style={{ position: "absolute", left: "50%", top: size * 0.98, transform: "translateX(-50%)", textAlign: "center", whiteSpace: "nowrap", opacity: p.at === undefined ? 1 : progress(frame, p.at - 10, p.at), WebkitTextStroke: "0px", textShadow: "none" }}>
                  {p.top && <div style={{ fontFamily: `${GEIST_MONO}, monospace`, fontSize: 22, letterSpacing: "0.14em", color: rgba(P.glow, 0.8) }}>{p.top}</div>}
                  {p.big && <div style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 54, letterSpacing: "-0.03em", lineHeight: 1.05, color: "#fff", textShadow: `0 0 14px ${rgba(P.vivid, 0.8)}` }}>{p.big}</div>}
                  {p.ipa && <div style={{ fontFamily: `${GEIST_MONO}, monospace`, fontSize: 26, color: P.glow }}>{p.ipa}</div>}
                </div>
              )}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};
/** the dark x-ray world (grid + scan lines) around anything */
export const XrayBg: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: XRAY }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${rgba(P.glow, 0.12)} 1px, transparent 1px), linear-gradient(90deg, ${rgba(P.glow, 0.12)} 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 5px)" }} />
    {children}
  </AbsoluteFill>
);
/** loupe over the frame: inside it `children` (an x-ray layer in frame coordinates), magnified */
export const XLoupe: React.FC<{ frame: number; cx: number; cy: number; on: number; R?: number; zoom?: number; label?: string; children: React.ReactNode }> = ({ frame, cx, cy, on, R = 190, zoom = 1.18, label, children }) => {
  if (on <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: Math.min(1, on), transform: `scale(${lerp(0.7, 1, Math.min(1, on))})`, transformOrigin: `${cx}px ${cy}px` }}>
      <div style={{ position: "absolute", left: cx + R * 0.62, top: cy + R * 0.62, width: 56, height: 230, borderRadius: 28, background: `linear-gradient(90deg, ${P.main}, #137487 45%, ${P.main})`, transform: "rotate(-45deg)", transformOrigin: "28px 0px", boxShadow: "0 24px 30px -16px rgba(0,30,40,0.5)" }} />
      <div style={{ position: "absolute", left: cx - R, top: cy - R, width: R * 2, height: R * 2, borderRadius: "50%", overflow: "hidden", boxShadow: "0 30px 60px -20px rgba(0,30,40,0.45)" }}>
        <div style={{ position: "absolute", left: -(cx - R), top: -(cy - R), width: 1080, height: 1920, transform: `scale(${zoom})`, transformOrigin: `${cx}px ${cy}px` }}>{children}</div>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(60% 40% at 30% 22%, rgba(255,255,255,0.28), rgba(255,255,255,0) 70%)" }} />
      </div>
      <svg width={R * 2 + 40} height={R * 2 + 40} style={{ position: "absolute", left: cx - R - 20, top: cy - R - 20, overflow: "visible" }}>
        <defs>
          <linearGradient id={`xl-ring-${Math.round(R)}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E9F7F9" />
            <stop offset="0.45" stopColor={P.vivid} />
            <stop offset="1" stopColor={P.main} />
          </linearGradient>
        </defs>
        <circle cx={R + 20} cy={R + 20} r={R + 6} fill="none" stroke={`url(#xl-ring-${Math.round(R)})`} strokeWidth={16} />
        <circle cx={R + 20} cy={R + 20} r={R - 8} fill="none" stroke={rgba(P.glow, 0.7)} strokeWidth={6} strokeDasharray="2 14" />
      </svg>
      <div style={{ position: "absolute", left: cx - R, top: cy - R - 58, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 22, letterSpacing: "0.14em", color: P.main }}>{label ?? `X-RAY ×${zoom.toFixed(2)}`}</div>
    </div>
  );
};
/** a scanned evidence card: 1-bit dither of `image`, a scan bar, numbered findings */
export const ScanCard: React.FC<{ frame: number; at: number; x: number; y: number; w: number; h: number; image: HTMLImageElement | null; title: string; tag?: string; findings?: { n: number; x: number; y: number; t: string; at: number }[]; scanDur?: number }> = ({ frame, at, x, y, w, h, image, title, tag, findings = [], scanDur = 60 }) => {
  const k = springAt(frame, at, SPRING.smooth);
  const scan = ease.inOut(progress(frame, at + 8, at + 8 + scanDur));
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: Math.min(1, k), transform: `translateY(${(1 - Math.min(1, k)) * 50}px)` }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: `${GEIST_MONO}, monospace`, fontSize: 22, letterSpacing: "0.14em", color: INK, marginBottom: 12 }}>
        <span>{title}</span>
        <span style={{ color: P.vivid }}>{tag ?? `SCAN ${Math.round(scan * 100)}%`}</span>
      </div>
      <div style={{ position: "relative", width: w, height: h, background: "#fff", boxShadow: `0 0 0 1.5px ${rgba(P.main, 0.25)}, 0 30px 50px -30px ${rgba(P.main, 0.5)}`, overflow: "hidden" }}>
        {image && (
          <ShaderGate style={{ left: 0, top: 0, width: w, height: h }} label={`scan ${title}`}>
            <ImageDithering speed={0} frame={0} image={image} colorBack={P.pale} colorFront={P.main} colorHighlight={P.vivid} type="8x8" size={3} colorSteps={2} originalColors={false} fit="cover" scale={1} width={w} height={h} />
          </ShaderGate>
        )}
        <div style={{ position: "absolute", left: 0, right: 0, top: scan * h, bottom: 0, background: "#fff" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: scan * h - 2, height: 4, background: P.vivid, boxShadow: `0 0 26px 8px ${rgba(P.vivid, 0.45)}`, opacity: scan < 1 ? 1 : 0 }} />
        {findings.map((m) => {
          const s2 = Math.min(1, springAt(frame, m.at, SPRING.snappy));
          return (
            <div key={m.n} style={{ position: "absolute", left: m.x, top: m.y, transform: `scale(${s2})`, transformOrigin: "0 0", display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: P.vivid, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 22, boxShadow: "0 0 0 4px #fff" }}>{m.n}</div>
              <div style={{ background: "#fff", padding: "6px 14px", fontFamily: `${GEIST_MONO}, monospace`, fontSize: 24, color: INK }}>{m.t}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
