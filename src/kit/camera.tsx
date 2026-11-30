import React, { createContext, useContext } from "react";
import { AbsoluteFill } from "remotion";
import { cubicBezier } from "motion";
import { ease, progress, springAt, SPRING, type SpringConfig } from "../stage/motion";

// Camera engine: "expensive" 2.5D camera for 9:16 reels (Remotion, plain DOM, no three.js).
// The scene is a stack of flat <Layer z> planes at depths (1 = subject, >1 behind, <1 in front);
// one virtual camera moves through them, so every move gets real parallax, a depth of field and,
// when the camera moves fast, real motion blur (the scene is drawn at several moments inside the shutter).
//
//   <Camera frame={frame} lens="tele" float={4} aperture={10} keys={[...slowPush({ at: 0, dur: 300 }), ...rackFocus({ at: 120, to: 3 })]}>
//     <Layer z={4} bleed="auto"><Backdrop /></Layer>
//     <Layer z={1}><Headline /></Layer>
//     <Layer z={0.6} x={-300} y={500}><Sticker /></Layer>
//   </Camera>
//
// Only the "expensive" set: slow push, pull-back reveal, short arc, parallax truck, pedestal, rack focus,
// float, one whip per reel. No shake / crash zoom / dutch / fisheye / bounce (cheap look). Rules: new-v SKILL «Камера».

export type CamState = {
  /** truck: camera x in px of the subject plane (layers at the same x are centred) */
  x: number;
  /** pedestal: camera y in px of the subject plane (+ = down) */
  y: number;
  /** dolly: subject scale (1.07 = camera moved closer); layers in front grow faster -> depth */
  push: number;
  /** optical zoom: uniform scale, no parallax (use push instead, zoom only for a lens "breath") */
  zoom: number;
  /** orbit around the subject, degrees (keep within ±15) */
  arc: number;
  /** vertical orbit (look from above / below), degrees (keep within ±10) */
  tilt: number;
  /** horizon roll, degrees (keep within ±2) */
  roll: number;
  /** depth in focus (rack focus = key this) */
  focus: number;
  /** depth of field strength: blur px of a layer one depth unit away (0 = deep focus) */
  aperture: number;
};
const BASE: CamState = { x: 0, y: 0, push: 1, zoom: 1, arc: 0, tilt: 0, roll: 0, focus: 1, aperture: 0 };
const PROPS = Object.keys(BASE) as (keyof CamState)[];

/**
 * Camera ease. glide = in-out (every move), settle = fast start + long tail (arrivals, reveals),
 * whip = very fast middle (whip pans, with motion blur), cut = jump, linear = constant drift,
 * spring = critically damped (inertia, no overshoot), pop = overshoot (bouncy, use sparingly).
 */
export type CamEase = "glide" | "settle" | "whip" | "cut" | "linear" | "spring" | "pop";
const whipEase = cubicBezier(0.85, 0, 0.15, 1);
const INERTIA: SpringConfig = { stiffness: 100, damping: 20 }; // damping = 2·√stiffness -> no overshoot

/** Camera key: from frame `at`, move the given props to these values over `dur` frames */
export type CamKey = Partial<CamState> & { at: number; dur?: number; ease?: CamEase };

const easeAt = (frame: number, k: CamKey) => {
  const e = k.ease ?? "glide";
  if (e === "cut") return frame >= k.at ? 1 : 0;
  if (e === "spring") return springAt(frame, k.at, INERTIA);
  if (e === "pop") return springAt(frame, k.at, SPRING.bouncy);
  const t = progress(frame, k.at, k.at + Math.max(1, k.dur ?? 60));
  return e === "linear" ? t : e === "settle" ? ease.outExpo(t) : e === "whip" ? whipEase(t) : ease.inOut(t);
};

/** Camera state at a (fractional) frame: each key blends from the previous target of its prop, so overlapping moves stay smooth */
export const camAt = (frame: number, keys: CamKey[], start: Partial<CamState> = {}): CamState => {
  const sorted = keys.map((k, i) => [k, i] as const).sort((a, b) => a[0].at - b[0].at || a[1] - b[1]).map(([k]) => k);
  const s = { ...BASE, ...start };
  for (const p of PROPS) {
    let prev = s[p];
    let v = prev;
    for (const k of sorted) {
      const to = k[p];
      if (to === undefined) continue;
      v += (to - prev) * easeAt(frame, k);
      prev = to;
    }
    s[p] = v;
  }
  return s;
};

/** Lens: depth compression. tele = compressed, calm parallax (the "expensive" default), wide = strong parallax */
export const LENS = { tele: 0.45, standard: 1, wide: 1.7 } as const;
export type Lens = keyof typeof LENS | number;

/** Floating camera: slow hand-free drift (incommensurate sines, 5-12 s periods), amplitude in px */
const floatAt = (f: number, a: number) => {
  if (!a) return { x: 0, y: 0, roll: 0, push: 1 };
  const w = (p: number) => (2 * Math.PI) / p;
  return {
    x: (a * (Math.sin(f * w(533)) + 0.5 * Math.sin(f * w(311) + 1.3))) / 1.5,
    y: (a * (Math.sin(f * w(467) + 0.7) + 0.5 * Math.sin(f * w(263) + 2.1))) / 1.5,
    roll: a * 0.025 * Math.sin(f * w(701) + 0.4),
    push: 1 + a * 0.0012 * Math.sin(f * w(619) + 1.9),
  };
};

type Ctx = { s: CamState; k: number };
const CamCtx = createContext<Ctx>({ s: BASE, k: 1 });

/** Screen-space speed of the camera between two moments (px of the subject plane), used to decide on motion blur */
const speed = (a: CamState, b: CamState) =>
  Math.abs(a.x * a.push - b.x * b.push) + Math.abs(a.y * a.push - b.y * b.push) + Math.abs(a.push - b.push) * 900 + Math.abs(a.zoom - b.zoom) * 900 + Math.abs(a.arc - b.arc) * 22 + Math.abs(a.tilt - b.tilt) * 22 + Math.abs(a.roll - b.roll) * 16;

/**
 * Virtual camera over <Layer> planes. keys = moves (use the helpers below), lens = depth compression,
 * float = drift amplitude px (3-6 = alive, never fully static), aperture / focus = defaults for DOF (keys override).
 * motionBlur: when the camera moves faster than ~3 px/frame the whole scene is drawn `samples` times inside
 * the shutter (0.5 = 180°) and averaged; slow moves cost nothing. Put the backdrop inside as a far Layer with `bleed`.
 */
export const Camera: React.FC<{
  frame: number;
  keys?: CamKey[];
  lens?: Lens;
  float?: number;
  aperture?: number;
  focus?: number;
  motionBlur?: boolean;
  shutter?: number;
  maxSamples?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ frame, keys = [], lens = "tele", float = 0, aperture = 0, focus = 1, motionBlur = true, shutter = 0.5, maxSamples = 16, style, children }) => {
  const k = typeof lens === "number" ? lens : LENS[lens];
  const at = (t: number): CamState => {
    const s = camAt(t, keys, { aperture, focus });
    const fl = floatAt(t, float);
    return { ...s, x: s.x + fl.x, y: s.y + fl.y, roll: s.roll + fl.roll, push: s.push * fl.push };
  };
  const now = at(frame);
  const v = motionBlur ? speed(now, at(frame - shutter)) : 0;
  const n = v < 3 ? 1 : Math.min(maxSamples, Math.max(3, Math.ceil(v / 4) + 1));
  // gaps between samples of very fast moves (whips) are filled with a small blur, so copies never strobe
  const gap = n > 1 ? v / (n - 1) : 0;
  const soften = gap > 6 ? `blur(${Math.min(24, gap * 0.45).toFixed(1)}px)` : undefined;
  const draw = (s: CamState) => (
    <AbsoluteFill style={{ transform: `scale(${s.zoom}) rotate(${s.roll}deg)`, transformOrigin: "540px 960px", filter: soften }}>
      <CamCtx.Provider value={{ s, k }}>{children}</CamCtx.Provider>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      {n === 1
        ? draw(now)
        : Array.from({ length: n }, (_, i) => (
            <AbsoluteFill key={i} style={{ opacity: 1 / (i + 1) }}>
              {draw(at(frame - shutter * (1 - i / (n - 1))))}
            </AbsoluteFill>
          ))}
    </AbsoluteFill>
  );
};

const F = 1200; // focal length in px: lateral world offset -> screen offset (arc / tilt parallax)

/**
 * A flat plane of the scene at depth `z` (1 = subject plane, 3-6 = backdrop, 0.4-0.8 = foreground).
 * x / y = world position (px of the subject plane), drawn in 1080x1920 coords like any AbsoluteFill.
 * bleed = the plane is this many px bigger on every side and children fill it (backdrops, so moves never show an edge);
 * "auto" = just big enough to cover the frame at this depth with ±700 px of truck / ±500 px of pedestal (far planes look small);
 * sharp = ignore depth of field.
 * turn = how much the plane turns with the arc (0 = billboard always facing the camera, 1 = fixed in the world).
 * Foreground layers the camera dollies through fade out (fly-through).
 */
export const Layer: React.FC<{ z?: number; x?: number; y?: number; bleed?: number | "auto"; sharp?: boolean; turn?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ z = 1, x = 0, y = 0, bleed = 0, sharp, turn = 0.6, style, children }) => {
  const { s, k } = useContext(CamCtx);
  const de = Math.max(0.08, 1 + (z - 1) * k); // lens-compressed depth
  const bx = bleed === "auto" ? Math.max(0, Math.ceil(1240 * de - 540)) : bleed; // (540 + 700) / S0 - 540, S0 = 1 / de
  const by = bleed === "auto" ? Math.max(0, Math.ceil(1460 * de - 960)) : bleed;
  const u = 1 - 1 / s.push; // how far the camera dollied towards the subject
  const ax = (s.arc * Math.PI) / 180;
  const ay = (s.tilt * Math.PI) / 180;
  const dep = 1 - u + (de - 1) * Math.cos(ax) * Math.cos(ay); // distance camera -> plane
  const near = progress(dep, 0.06, 0.22); // fly-through fade
  if (near <= 0) return null;
  const S = 1 / Math.max(0.06, dep);
  const tx = (F * (de - 1) * Math.sin(ax)) / dep + (x - s.x) * S;
  const ty = (-F * (de - 1) * Math.sin(ay)) / dep + (y - s.y) * S;
  const blur = sharp ? 0 : Math.min(48, (s.aperture * Math.abs(z - s.focus)) / Math.max(0.2, z));
  const rot = turn ? ` perspective(2600px) rotateY(${(-s.arc * turn).toFixed(2)}deg) rotateX(${(s.tilt * turn).toFixed(2)}deg)` : "";
  return (
    <AbsoluteFill
      style={{
        inset: `${-by}px ${-bx}px`,
        transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${S.toFixed(4)})${rot}`,
        transformOrigin: `${540 + bx}px ${960 + by}px`,
        filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
        opacity: near < 1 ? near : undefined,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/* ───────── moves: the expensive set (spread them into keys) ───────── */

type Move = { at: number; dur?: number; ease?: CamEase };

/** Slow push in: the default move under every thesis (subject 1 -> 1.04-1.08 over 3-5 s) */
export const slowPush = ({ at, dur = 240, to = 1.07, ease = "glide" }: Move & { to?: number }): CamKey[] => [{ at, dur, push: to, ease }];

/** Pull back reveal: starts close (cut to `from`) and settles out, the surroundings appear. Finale / climax */
export const pullBack = ({ at, dur = 150, from = 1.35, to = 1, ease = "settle" }: Move & { from?: number; to?: number }): CamKey[] => [
  { at, push: from, ease: "cut" },
  { at, dur, push: to, ease },
];

/** Short arc around the subject (10-20°): the background slides one way, the foreground the other */
export const arc = ({ at, dur = 300, to = 12, ease = "glide" }: Move & { to?: number }): CamKey[] => [{ at, dur, arc: to, ease }];

/** Parallax truck: sideways glide, depth layers separate */
export const truck = ({ at, dur = 240, to = 160, ease = "glide" }: Move & { to?: number }): CamKey[] => [{ at, dur, x: to, ease }];

/** Pedestal / crane: vertical glide that reveals a title or a number (negative = up) */
export const pedestal = ({ at, dur = 200, to = -220, ease = "settle" }: Move & { to?: number }): CamKey[] => [{ at, dur, y: to, ease }];

/** Rack focus: the focal plane travels to depth `to` (and optionally opens the aperture) */
export const rackFocus = ({ at, to, dur = 30, aperture, ease = "glide" }: Move & { to: number; aperture?: number }): CamKey[] => [{ at, dur, focus: to, ...(aperture !== undefined ? { aperture } : null), ease }];

/** Whip pan to world x `to` (put the next scene in a Layer at x = to): fast, blurred. Max one per reel */
export const whip = ({ at, to, dur = 16 }: Omit<Move, "ease"> & { to: number }): CamKey[] => [{ at, dur, x: to, ease: "whip" }];

/** Settle-in punch: hard cut lands slightly close (1.05) and glides to 1. Scene entry */
export const settleIn = ({ at, from = 1.05, dur = 40 }: Omit<Move, "ease"> & { from?: number }): CamKey[] => [
  { at, push: from, ease: "cut" },
  { at, dur, push: 1, ease: "settle" },
];

/** Fly through: dolly past the foreground layers (they fade as the camera passes) into the subject */
export const flyThrough = ({ at, dur = 180, to = 1.6, ease = "glide" }: Move & { to?: number }): CamKey[] => [{ at, dur, push: to, ease }];
