import React from "react";
import { AbsoluteFill } from "remotion";
import { Water } from "@paper-design/shaders-react";
import type { SpeechProps } from "../TatAvatar";
import { ease, lerp, progress, springAt, SPRING } from "../../stage/motion";
import { blurIn, GEIST, GEIST_MONO, GlassFilter, Host, nowSaying, rand, rgba, say, ShaderGate } from "./shared";

// Ahu - эксперт, style 2026 «Liquid Glass». World: an emerald glass lab in caustic light.
// Signature: real refraction - a thick glass slab slides over a giant number and bends it; data lives in glass tubes
// that fill with liquid. Her words leave her in a liquid "dynamic island" that stretches to every word.
// Story: thesis (question) -> number -> short conclusion. Palette family stays emerald / gold / forest.

const P = { main: "#0F5E45", vivid: "#1E8C64", glow: "#9FD9BF", pale: "#E8F5EF" }; // Ahu emerald (src/kit/presets/ahu.tsx)
export const AHU26_FRAMES = 480;
const INK = "#0B2A20";

const W1 = say(14, "Сколько татар в России?");
const W2 = say(84, "Четыре и семь десятых миллиона.");
const W3 = say(214, "В Татарстане два и одна.");
const W4 = say(292, "Два и шесть в других регионах.");
const W5 = say(380, "Больше половины не в Татарстане!");
const WORDS = [...W1, ...W2, ...W3, ...W4, ...W5];
const B2 = 192; // pull back to the tubes
const B3 = 368; // conclusion

/** Liquid glass surface (rim light, inner depth, coloured shadow) */
export const glass = (r: number, alpha = 0.32): React.CSSProperties => ({
  borderRadius: r,
  background: `linear-gradient(150deg, rgba(255,255,255,${alpha + 0.3}) 0%, rgba(255,255,255,${alpha}) 40%, rgba(255,255,255,${alpha * 0.6}) 100%)`,
  backdropFilter: "blur(22px) saturate(1.9)",
  WebkitBackdropFilter: "blur(22px) saturate(1.9)",
  boxShadow: [
    "inset 0 0 0 1.5px rgba(255,255,255,0.85)",
    "inset 3px 4px 2px -1px rgba(255,255,255,0.95)",
    `inset -3px -5px 10px -2px ${rgba(P.main, 0.22)}`,
    `0 46px 80px -28px ${rgba(P.main, 0.45)}`,
  ].join(", "),
});

/* ───────── world: caustic light ───────── */
const Bg: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ background: "#ECF5F0" }}>
    <ShaderGate style={{ inset: 0, opacity: 0.7 }} label="ahu water">
      <Water speed={0} frame={(frame / 60) * 1000} colorBack="#EAF4EE" colorHighlight="#FFFFFF" highlights={0.75} layering={0.5} edges={0.4} caustic={0.45} waves={0.3} size={0.5} width={1080} height={1920} />
    </ShaderGate>
    <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 85% 12%, ${rgba(P.glow, 0.55)}, transparent 70%), radial-gradient(60% 40% at 0% 70%, ${rgba("#BFE6D3", 0.6)}, transparent 70%)` }} />
  </AbsoluteFill>
);

/* ───────── giant number with an odometer roll ───────── */
const NUM = { top: 720, size: 540 };
const numFill: React.CSSProperties = { color: "transparent", backgroundImage: `linear-gradient(180deg, #34B98C 0%, ${P.main} 62%, #08402F 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text" };
/** slot-machine digit: spins while she asks, lands on `to` when she says it */
const SPIN = 0.22; // digits per frame while spinning
const Digit: React.FC<{ frame: number; at: number; to: number; phase?: number; size?: number; fill?: React.CSSProperties; from?: number; settle?: number }> = ({ frame, at, to, phase = 0, size = NUM.size, fill = numFill, from = 8, settle = 50 }) => {
  const free = (t: number) => Math.max(0, t - from) * SPIN + phase;
  const p0 = free(at);
  const target = Math.ceil(p0 / 10) * 10 + 10 + to;
  const k = ease.outExpo(progress(frame, at, at + settle));
  const p = frame < at ? free(frame) : p0 + (target - p0) * k;
  const fast = frame < at || k < 0.8;
  return (
    <div style={{ width: size * 0.6, height: size, overflow: "hidden", position: "relative" }}>
      {/* the strip repeats every 10 digits: show the position modulo 10 (seamless) */}
      <div style={{ transform: `translateY(${-(10 + (((p % 10) + 10) % 10)) * size}px)`, filter: fast ? `blur(${frame < at ? 4 : (1 - k) * 5}px)` : undefined }}>
        {Array.from({ length: 22 }, (_, i) => (
          <div key={i} style={{ height: size, lineHeight: 1, textAlign: "center", ...fill }}>
            {i % 10}
          </div>
        ))}
      </div>
    </div>
  );
};
const NumberLayer: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: NUM.top, opacity: progress(frame, 6, 22), display: "flex", justifyContent: "center", fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: NUM.size, letterSpacing: "-0.06em", fontVariantNumeric: "tabular-nums" }}>
    <Digit frame={frame} at={W2[0].f} to={4} />
    <div style={{ width: NUM.size * 0.22, height: NUM.size, lineHeight: 1, opacity: progress(frame, W2[0].f + 20, W2[0].f + 28), ...numFill }}>,</div>
    <Digit frame={frame} at={W2[2].f} to={7} phase={4.5} />
  </div>
);

/** Slot-machine number for any figure ("4 713 669", "1812"): digits spin from `from`, land one by one from `at` (step frames apart) */
/** lands = landing frame of every digit (overrides at + k * step), e.g. synced to the spoken number */
export const SlotNumber: React.FC<{ frame: number; text: string; from: number; at: number; step?: number; lands?: number[]; settle?: number; size: number; top: number; left?: number; color?: [string, string]; style?: React.CSSProperties }> = ({ frame, text, from, at, step = 6, lands, settle = 34, size, top, left, color = ["#34B98C", P.main], style }) => {
  const fill: React.CSSProperties = { color: "transparent", backgroundImage: `linear-gradient(180deg, ${color[0]} 0%, ${color[1]} 70%)`, WebkitBackgroundClip: "text", backgroundClip: "text" };
  let d = 0;
  return (
    <div style={{ position: "absolute", left: left ?? 0, right: left === undefined ? 0 : undefined, top, display: "flex", justifyContent: left === undefined ? "center" : "flex-start", opacity: progress(frame, from, from + 12), fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: size, letterSpacing: "-0.06em", fontVariantNumeric: "tabular-nums", ...style }}>
      {text.split("").map((ch, i) => {
        if (!/\d/.test(ch)) return <div key={i} style={{ width: size * (ch === " " ? 0.2 : 0.26), height: size, lineHeight: 1, ...fill }}>{ch === " " ? "" : ch}</div>;
        const k = d++;
        return <Digit key={i} frame={Math.max(frame, from)} at={lands?.[k] ?? at + k * step} to={Number(ch)} phase={k * 3.7} size={size} fill={fill} from={from} settle={settle} />;
      })}
    </div>
  );
};

/** Glass chip with a short mono label (facts, sources, «проверь себя») */
export const GlassChip: React.FC<{ frame: number; at: number; text: string; x: number; y: number; size?: number; color?: string; mono?: boolean }> = ({ frame, at, text, x, y, size = 26, color = P.main, mono = true }) => (
  <div style={{ position: "absolute", left: x, top: y, display: "inline-flex", ...glass(999, 0.3), padding: `${size * 0.46}px ${size}px`, fontFamily: mono ? `${GEIST_MONO}, monospace` : `${GEIST}, sans-serif`, fontWeight: mono ? 500 : 700, fontSize: size, letterSpacing: mono ? "0.1em" : "-0.01em", color, whiteSpace: "nowrap", ...blurIn(frame, at, SPRING.snappy, 18, 12) }}>{text}</div>
);

/** a slab of thick glass: the layer under it is drawn again inside, bent at the rim and magnified */
const Slab: React.FC<{ id: string; x: number; y: number; w: number; h: number; r: number; zoom?: number; strength?: number; children: React.ReactNode; opacity?: number }> = ({ id, x, y, w, h, r, zoom = 1.1, strength = 110, children, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity }}>
    <GlassFilter id={id} w={w} h={h} r={r} bevel={Math.min(w, h) * 0.22} strength={strength} />
    <div style={{ position: "absolute", inset: 0, borderRadius: r, background: "rgba(236,245,240,0.5)", backdropFilter: "blur(30px) saturate(1.6)", WebkitBackdropFilter: "blur(30px) saturate(1.6)" }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: r, overflow: "hidden", filter: `url(#${id})` }}>
      <div style={{ position: "absolute", left: -x, top: -y, width: 1080, height: 1920, transform: `scale(${zoom})`, transformOrigin: `${x + w / 2}px ${y + h / 2}px` }}>{children}</div>
    </div>
    <div style={{ position: "absolute", inset: 0, ...glass(r, 0.06), backdropFilter: undefined, WebkitBackdropFilter: undefined }} />
    {/* specular streak */}
    <div style={{ position: "absolute", inset: 0, borderRadius: r, background: "linear-gradient(115deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 26%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.25) 100%)", mixBlendMode: "screen" }} />
  </div>
);

/* ───────── glass tubes with liquid (data) ───────── */
const Tube: React.FC<{ frame: number; cx: number; level: number; at: number; dur: number; value: string; label: string; tint: string; top0: string; W?: number; H?: number; top?: number; unit?: string }> = ({ frame, cx, level, at, dur, value, label, tint, top0, W = 200, H = 600, top = 520, unit = "млн" }) => {
  const inT = springAt(frame, at - 26, SPRING.smooth);
  const fill = ease.out(progress(frame, at, at + dur)) * level;
  const settle = progress(frame, at + dur, at + dur + 90);
  const amp = (fill > 0 ? 9 : 0) * (1 - settle) + 2.5;
  const lh = (H - 16) * fill;
  const wave = Array.from({ length: 21 }, (_, i) => {
    const x = (i / 20) * (W - 16);
    const y = 14 + Math.sin(i * 0.62 + frame * 0.16) * amp;
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  const shown = Math.min(1, inT);
  return (
    <div style={{ position: "absolute", left: cx - W / 2, top, width: W, height: H + 150, opacity: shown, transform: `translateY(${(1 - inT) * 80}px)`, filter: shown < 0.99 ? `blur(${(1 - shown) * 14}px)` : undefined }}>
      {/* value over the tube */}
      <div style={{ position: "absolute", left: -60, right: -60, top: -128, textAlign: "center", fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: 96, letterSpacing: "-0.05em", color: tint, opacity: progress(frame, at + 6, at + 16) }}>
        {value}
        {unit && <span style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em", marginLeft: 8 }}>{unit}</span>}
      </div>
      {/* the tube */}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, ...glass(W / 2, 0.18), overflow: "hidden" }}>
        {/* liquid */}
        <div style={{ position: "absolute", left: 8, right: 8, bottom: 8, height: lh, borderRadius: `0 0 ${W / 2 - 8}px ${W / 2 - 8}px` }}>
          <svg width={W - 16} height={lh + 30} style={{ position: "absolute", left: 0, top: -14 }}>
            <defs>
              <linearGradient id={`liq-${cx}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={top0} />
                <stop offset="1" stopColor={tint} />
              </linearGradient>
            </defs>
            <path d={`${wave} L${W - 16} ${lh + 30} L0 ${lh + 30} Z`} fill={`url(#liq-${cx})`} />
          </svg>
          {/* bubbles */}
          {Array.from({ length: 7 }, (_, i) => {
            if (frame < at || lh < 40) return null;
            const sp = 2.2 + rand(i + cx) * 2.4;
            const t = (frame - at) * sp + rand(i * 3 + cx) * lh;
            const by = lh - (t % Math.max(1, lh - 20));
            const s = 8 + rand(i + 0.5) * 10;
            return <div key={i} style={{ position: "absolute", left: 18 + rand(i * 7 + cx) * (W - 60), top: by, width: s, height: s, borderRadius: "50%", border: "1.5px solid rgba(255,255,255,0.75)", background: "rgba(255,255,255,0.18)" }} />;
          })}
        </div>
        {/* glass highlights over the liquid */}
        <div style={{ position: "absolute", left: 22, top: 30, bottom: 40, width: 18, borderRadius: 9, background: "linear-gradient(180deg, rgba(255,255,255,0.9), rgba(255,255,255,0.1))" }} />
        <div style={{ position: "absolute", right: 16, top: 60, bottom: 60, width: 6, borderRadius: 3, background: "rgba(255,255,255,0.45)" }} />
      </div>
      <div style={{ position: "absolute", left: -80, right: -80, top: H + 26, textAlign: "center", fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 38, letterSpacing: "-0.02em", color: INK }}>{label}</div>
    </div>
  );
};

/* ───────── speech: a liquid "dynamic island" that stretches to every word ───────── */
const Island: React.FC<SpeechProps> = ({ frame, words, head, headX, dirAt, size }) => {
  const now = nowSaying(frame, words, 22);
  if (!now) return null;
  const { i, w, d, silent } = now;
  let start = i;
  while (start > 0 && words[start].f - words[start - 1].f <= 22) start--;
  const open = Math.min(1, springAt(frame, words[start].f - 6, SPRING.smooth)) * (silent ? 1 - ease.inOut(progress(d, 22, 36)) : 1);
  if (open <= 0.01) return null;
  const dir = dirAt(w.f, i);
  const fs = 42 * size;
  const tw = (s: string) => s.length * fs * 0.58 + 70 * size;
  const k = Math.min(1, springAt(frame, w.f, SPRING.snappy));
  const width = lerp(i > start ? tw(words[i - 1].w) : 70 * size, tw(w.w), k) * (0.4 + 0.6 * open);
  const h = 92 * size;
  const anchor = headX(w.f) + dir * 150 * size;
  const left = Math.max(40, Math.min(1040 - width, dir > 0 ? anchor : anchor - width));
  const top = head.y - 120 * size;
  const squash = 1 - 0.06 * (1 - k);
  const prev = i > start ? words[i - 1].w : "";
  const prevOut = ease.in(progress(d, 0, 7));
  const num = /\d|два|одна|шесть|четыре|семь|половины/i.test(w.w);
  return (
    <>
      <div style={{ position: "absolute", left: dir > 0 ? left - 30 * size : left + width + 6 * size, top: top + h * 0.62, width: 24 * size, height: 24 * size, ...glass(12 * size, 0.3), opacity: open, transform: `scale(${open})` }} />
      <div style={{ position: "absolute", left, top, width, height: h, ...glass(h / 2, 0.42), opacity: Math.min(1, open * 1.5), transform: `scale(${1 / squash}, ${squash})`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {prev && prevOut < 1 && <span style={{ position: "absolute", fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: fs, letterSpacing: "-0.02em", color: INK, opacity: 1 - prevOut, filter: `blur(${prevOut * 10}px)`, whiteSpace: "nowrap" }}>{prev}</span>}
        <span style={{ position: "absolute", fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: fs, letterSpacing: "-0.02em", color: num ? P.vivid : INK, opacity: k, filter: k < 0.98 ? `blur(${(1 - k) * 10}px)` : undefined, whiteSpace: "nowrap" }}>{w.w}</span>
      </div>
    </>
  );
};

/** the conclusion lines (drawn twice: as is and inside the glass pill) */
const Conclusion: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", left: 100, right: 60, top: 470 }}>
    <div style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 120, letterSpacing: "-0.05em", lineHeight: 1, color: INK, ...blurIn(frame, W5[0].f - 4, SPRING.snappy, 30, 16) }}>Больше</div>
    <div style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 800, fontSize: 196, letterSpacing: "-0.065em", lineHeight: 1.02, color: "transparent", backgroundImage: `linear-gradient(180deg, #34B98C, ${P.main})`, WebkitBackgroundClip: "text", backgroundClip: "text", ...blurIn(frame, W5[1].f - 4, SPRING.snappy, 30, 16) }}>половины</div>
    <div style={{ marginTop: 18, fontFamily: `${GEIST}, sans-serif`, fontWeight: 500, fontSize: 64, letterSpacing: "-0.03em", color: INK, ...blurIn(frame, W5[2].f - 4) }}>живут не в Татарстане</div>
  </div>
);

export const Ahu26: React.FC<{ frame: number }> = ({ frame }) => {
  const pull = Math.min(1, springAt(frame, B2 - 8, SPRING.soft)); // camera pulls back: hero size -> normal
  const scale = lerp(1.3, 1, pull);
  const push = 1 + 0.035 * ease.inOut(progress(frame, 0, B2)); // slow push in on the number
  const numOut = ease.in(progress(frame, B2 - 6, B2 + 16));
  const slabX = lerp(-480, 600, ease.inOut(progress(frame, 34, 168)));
  const tubesOut = ease.in(progress(frame, B3 - 6, B3 + 14));
  const pillX = lerp(1080, 330, ease.inOut(progress(frame, B3 + 30, B3 + 100)));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Bg frame={frame} />
      {/* beat 1: question + giant number behind her, the slab bends it */}
      {numOut < 1 && (
        <AbsoluteFill style={{ transform: `scale(${push * (1 - numOut * 0.06)})`, opacity: 1 - numOut, filter: numOut > 0 ? `blur(${numOut * 18}px)` : undefined }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 230 }}>
            <div style={{ display: "inline-flex", ...glass(999, 0.3), padding: "12px 26px", fontFamily: `${GEIST_MONO}, monospace`, fontSize: 26, letterSpacing: "0.1em", color: P.main, ...blurIn(frame, 2) }}>ФАКТ 01 · ПЕРЕПИСЬ 2021</div>
            <div style={{ marginTop: 26, display: "flex", flexWrap: "wrap", columnGap: 26, fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 104, letterSpacing: "-0.05em", lineHeight: 1, color: INK }}>
              {W1.map((x) => (
                <span key={x.f} style={{ display: "inline-block", ...blurIn(frame, x.f - 4, SPRING.snappy, 30, 16) }}>
                  {x.w}
                </span>
              ))}
            </div>
          </div>
          <div style={{ position: "absolute", right: 120, top: NUM.top - 142, fontFamily: `${GEIST}, sans-serif`, fontWeight: 700, fontSize: 92, letterSpacing: "-0.04em", color: P.main, ...blurIn(frame, W2[4].f, SPRING.snappy) }}>млн</div>
          <NumberLayer frame={frame} />
          <Slab id="ahu-slab" x={slabX} y={NUM.top - 40} w={380} h={NUM.size + 80} r={120} zoom={1.12} opacity={progress(frame, 30, 40)}>
            <NumberLayer frame={frame} />
          </Slab>
        </AbsoluteFill>
      )}
      {/* beat 2: where - glass tubes fill up */}
      {frame >= B2 - 10 && tubesOut < 1 && (
        <AbsoluteFill style={{ opacity: 1 - tubesOut, filter: tubesOut > 0 ? `blur(${tubesOut * 16}px)` : undefined }}>
          <div style={{ position: "absolute", left: 100, right: 100, top: 230, fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 92, letterSpacing: "-0.05em", lineHeight: 1, color: INK, ...blurIn(frame, B2 + 2) }}>И где они живут?</div>
          <Tube frame={frame} cx={420} level={0.7} at={W3[3].f} dur={44} value="2,1" label="Татарстан" tint="#3E9E7B" top0="#BFE8D6" />
          <Tube frame={frame} cx={740} level={0.87} at={W4[0].f} dur={50} value="2,6" label="другие регионы" tint={P.main} top0="#2FB386" />
        </AbsoluteFill>
      )}
      {/* beat 3: conclusion, the glass pill passes over the key word */}
      {frame >= B3 && (
        <AbsoluteFill>
          <Conclusion frame={frame} />
          <Slab id="ahu-pill" x={pillX} y={596} w={430} h={196} r={98} zoom={1.1} strength={60} opacity={progress(frame, B3 + 30, B3 + 40)}>
            <Conclusion frame={frame} />
          </Slab>
          <div style={{ position: "absolute", left: 100, top: 1000, display: "inline-flex", ...glass(999, 0.35), padding: "14px 30px", fontFamily: `${GEIST}, sans-serif`, fontWeight: 700, fontSize: 40, color: P.main, ...blurIn(frame, B3 + 70) }}>≈ 55%</div>
        </AbsoluteFill>
      )}
      <Host
        frame={frame}
        host="ahu"
        scale={scale}
        words={WORDS}
        speech={Island}
        keys={[{ at: 0, e: "curious" }, { at: W2[0].f, e: "explaining" }, { at: W3[0].f, e: "point-right" }, { at: W4[0].f, e: "explaining" }, { at: W5[0].f, e: "proud" }]}
      />
    </AbsoluteFill>
  );
};

/* ───────── exports for reels (relay look: src/kit/styles26/look.ts) ───────── */
export const AhuWorld = Bg;
export const GlassSlab = Slab;
export const GlassTube = Tube;
export const AhuSpeech = Island;
export const AHU = { P, INK };
/** scene transition: from glass blur to sharp, out into blur */
export const ahuScene = (frame: number, [a, b]: readonly [number, number]): React.CSSProperties => {
  const i = a === 0 ? 1 : ease.out(progress(frame, a - 2, a + 14));
  const o = ease.in(progress(frame, b - 2, b + 12));
  if (i <= 0 || o >= 1) return { opacity: 0 };
  const blur = (1 - i) * 18 + o * 16;
  return { opacity: Math.min(i, 1 - o), filter: blur > 0.2 ? `blur(${blur}px)` : undefined, transform: `scale(${1 + (1 - i) * 0.04 - o * 0.03})` };
};
