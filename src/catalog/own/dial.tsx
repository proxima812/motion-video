import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, INTER } from "../../kit/design";
import { SPRING, springAt, type SpringConfig } from "../../stage/motion";

// Real motion blur (posts.design: motion.dev "real rotational motion blur on HTML elements", Nov 2026), light mode.
// Smear = temporal supersampling: the scene is drawn at several sub-frame moments and averaged, so anything that moves
// fast (spins, whips, fly-ins) gets true directional blur. RotaryDial = compass / value dial that spins with it.

/**
 * Real motion blur for any animated element: `render(t)` is drawn at `samples` moments inside the shutter
 * (t from frame - shutter to frame, t may be fractional) and averaged (layer k gets opacity 1/(k+1) = equal mix).
 * Put only the moving part inside; static text stays outside. samples = 1 -> no blur (use it when nothing moves).
 */
export const Smear: React.FC<{ frame: number; render: (t: number) => React.ReactNode; samples?: number; shutter?: number }> = ({ frame, render, samples = 12, shutter = 0.9 }) => {
  const n = Math.max(1, Math.round(samples));
  if (n === 1) return <AbsoluteFill>{render(frame)}</AbsoluteFill>;
  return (
    <AbsoluteFill>
      {Array.from({ length: n }, (_, k) => (
        <AbsoluteFill key={k} style={{ opacity: 1 / (k + 1) }}>
          {render(frame - shutter * (1 - k / (n - 1)))}
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

/** Value of a keyed spring track: keys[0].to = start, each next key springs from the previous value at its `at` (fractional frames ok) */
export type DialKey = { at: number; to: number };
export const keyed = (t: number, keys: DialKey[], cfg: SpringConfig = SPRING.smooth) =>
  keys.reduce((v, k, i) => (i === 0 ? k.to : v + (k.to - keys[i - 1].to) * springAt(t, k.at, cfg)), 0);

const POINTS_RU = ["С", "ССВ", "СВ", "ВСВ", "В", "ВЮВ", "ЮВ", "ЮЮВ", "Ю", "ЮЮЗ", "ЮЗ", "ЗЮЗ", "З", "ЗСЗ", "СЗ", "ССЗ"];
const CARDINAL: Record<number, string> = { 0: "С", 90: "В", 180: "Ю", 270: "З" };
const norm = (v: number) => ((Math.round(v) % 360) + 360) % 360;
/** Compass point of a heading (16 points, Russian) */
export const compassPoint = (v: number) => POINTS_RU[Math.round(norm(v) / 22.5) % 16];

/**
 * Compass dial (top arc of a big ring) under a fixed needle with a huge heading readout.
 * keys = heading track (degrees, may go past 360 for extra turns); fast turns get real rotational motion blur (Smear).
 * label = small caption under the number; labelFor = label of every 10th tick (default "010" / cardinal letters).
 */
export const RotaryDial: React.FC<{
  frame: number;
  keys: DialKey[];
  accent?: string;
  label?: string;
  spring?: SpringConfig;
  /** label of every 10th tick: v = 0..359 on the ring, raw = the unwrapped value (years etc.) */
  labelFor?: (v: number, raw: number) => string;
  readout?: (v: number) => React.ReactNode;
  radius?: number;
  top?: number;
  /** a value scale, not a compass: no cardinal letters / bold N / accent 0 */
  plain?: boolean;
}> = ({ frame, keys, accent = "#E2B007", label = "курс", spring = SPRING.smooth, labelFor, readout, radius = 720, top = 1060, plain }) => {
  const R = radius;
  const cx = 540;
  const cy = top + R;
  const h = keyed(frame, keys, spring);
  const speed = Math.abs(h - keyed(frame - 1, keys, spring)); // degrees per frame
  const samples = speed < 0.4 ? 1 : Math.min(18, 4 + Math.ceil(speed * 0.8));
  const lab = labelFor ?? ((v: number) => CARDINAL[v] ?? String(v).padStart(3, "0"));
  const ring = (t: number) => {
    const hv = keyed(t, keys, spring);
    const ticks: string[] = [];
    const labels: React.ReactNode[] = [];
    for (let v = Math.floor(hv) - 58; v <= Math.ceil(hv) + 58; v++) {
      const a = ((v - hv) * Math.PI) / 180;
      const vv = ((v % 360) + 360) % 360;
      const len = vv % 10 === 0 ? 46 : vv % 5 === 0 ? 30 : 17;
      const sx = cx + R * Math.sin(a);
      const sy = cy - R * Math.cos(a);
      ticks.push(`M${sx.toFixed(1)} ${sy.toFixed(1)}L${(cx + (R - len) * Math.sin(a)).toFixed(1)} ${(cy - (R - len) * Math.cos(a)).toFixed(1)}`);
      if (vv % 10 === 0) {
        const lr = R - 92;
        const card = !plain && CARDINAL[vv] !== undefined;
        labels.push(
          <text key={v} x={cx + lr * Math.sin(a)} y={cy - lr * Math.cos(a)} transform={`rotate(${(a * 180) / Math.PI} ${cx + lr * Math.sin(a)} ${cy - lr * Math.cos(a)})`} textAnchor="middle" dominantBaseline="middle" fontFamily={`${INTER}, sans-serif`} fontWeight={card ? 700 : 500} fontSize={card ? 50 : 32} fill={!plain && vv === 0 ? accent : card ? INK : "rgba(37, 27, 58, 0.55)"}>
            {lab(vv, v)}
          </text>,
        );
      }
    }
    return (
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={ticks.join("")} stroke="rgba(37, 27, 58, 0.6)" strokeWidth={3} strokeLinecap="round" />
        {labels}
      </svg>
    );
  };
  return (
    <AbsoluteFill>
      {/* static: the dial body (a turning disc looks the same at every angle) */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="dial-body" cx="50%" cy="50%" r="50%">
            <stop offset="0.82" stopColor="#F1EFF6" />
            <stop offset="1" stopColor="#FFFFFF" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={R + 40} fill="url(#dial-body)" stroke="rgba(37, 27, 58, 0.08)" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(37, 27, 58, 0.12)" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={R - 150} fill="none" stroke="rgba(37, 27, 58, 0.08)" strokeWidth={2} />
      </svg>
      <Smear frame={frame} samples={samples} shutter={0.9} render={ring} />
      {/* fixed needle */}
      <div style={{ position: "absolute", left: cx - 3, top: top - 70, width: 6, height: 150, borderRadius: 3, background: accent }} />
      {/* readout */}
      <div style={{ position: "absolute", left: 0, right: 0, top: top - 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <div style={{ fontFamily: `${INTER}, sans-serif`, fontWeight: 400, fontSize: 230, letterSpacing: "-0.05em", lineHeight: 1, color: INK, fontVariantNumeric: "tabular-nums" }}>
          {readout ? readout(h) : `${String(norm(h)).padStart(3, "0")}°`}
        </div>
        <div style={{ fontFamily: `${INTER}, sans-serif`, fontWeight: 500, fontSize: 30, letterSpacing: "0.22em", lineHeight: 1, color: "rgba(37, 27, 58, 0.5)", textTransform: "uppercase" }}>
          {readout ? label : `${compassPoint(h)} · ${label}`}
        </div>
      </div>
    </AbsoluteFill>
  );
};
