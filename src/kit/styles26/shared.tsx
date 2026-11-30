import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadGeistMono } from "@remotion/google-fonts/GeistMono";
import { TatAvatar, type AvatarKey, type SpeechProps, type SpokenWord, type StanceKey } from "../TatAvatar";
import { QUAD_FIT, type HostId } from "../quadFit";
import { ease, progress, springAt, SPRING, type SpringConfig } from "../../stage/motion";

// Styles 2026, round 2 (drafts for approval, 2026-11-30). Each host gets a "world" with one signature device,
// kinetic type that moves with her voice, and her own way the spoken words leave her (SpeechProps renderer for TatAvatar):
//   Ahu - liquid glass (real refraction, glass tubes, dynamic-island speech)
//   Alicja - scrapbook collage (paper shader, polaroids, tape, boiling hand-drawn lines, stop-motion on twos)
//   Kamilya - museum (gallery light, vitrine, gilded liquid-metal type, audio-guide placards)
//   Aysylu - runway (fluted glass reveal, liquid chrome type, flash cuts, shoppable tags on her look)
//   Chulpan - x-ray research (lens that shows the word's roots, dither scans, decoding words)
// No on-screen caption bar: the words always come out of the host. Light mode, palettes from each host's family.

// fonts: only the weights the drafts use (the catalog already loads hundreds of font files);
// host-specific faces are loaded in the host's own file
const SUB = ["latin", "cyrillic"] as const;
export const GEIST = loadGeist("normal", { weights: ["500", "600", "800"], subsets: [...SUB] }).fontFamily;
export const GEIST_MONO = loadGeistMono("normal", { weights: ["500"], subsets: [...SUB] }).fontFamily;

export const rgba = (hex: string, a: number) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** deterministic pseudo-random 0..1 */
export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** stop-motion: hold every pose for `n` frames ("on twos" = 2) */
export const onTwos = (frame: number, n = 2) => Math.floor(frame / n) * n;

/** words of a line from one start with a fixed step (the host's spoken words) */
export const say = (at: number, text: string, step = 11): SpokenWord[] => text.split(" ").map((w, i) => ({ f: at + i * step, w }));

/** the word being said now (the last one started), and how long ago it started */
export const nowSaying = (frame: number, words: SpokenWord[], hold = 26) => {
  let i = -1;
  for (let k = 0; k < words.length; k++) if (words[k].f <= frame) i = k;
  if (i < 0) return null;
  const d = frame - words[i].f;
  // silent = the line ended (no next word soon) and the last word has been held long enough
  const silent = (!words[i + 1] || words[i + 1].f - words[i].f > hold) && d > hold;
  return { i, w: words[i], d, silent };
};

/** 2026 reveal: from blur + small rise to sharp */
export const blurIn = (frame: number, at: number, cfg: SpringConfig = SPRING.smooth, rise = 26, blur = 18): React.CSSProperties => {
  const t = springAt(frame, at, cfg);
  const k = Math.min(1, t);
  return { opacity: k, filter: k < 0.999 ? `blur(${(1 - k) * blur}px)` : undefined, transform: `translateY(${(1 - t) * rise}px)` };
};

/** Kinetic line: each word comes in (blur -> sharp) exactly when it is spoken; `key` words get keyStyle */
export const Kinetic: React.FC<{
  frame: number;
  words: { f: number; w: string }[];
  size: number;
  font: string;
  weight?: number;
  color?: string;
  lead?: number;
  keys?: string[];
  keyStyle?: React.CSSProperties;
  style?: React.CSSProperties;
  wordStyle?: React.CSSProperties;
  show?: (w: string) => string;
}> = ({ frame, words, size, font, weight = 600, color = "#111", lead = 4, keys = [], keyStyle, style, wordStyle, show = (w) => w }) => (
  <div style={{ display: "flex", flexWrap: "wrap", columnGap: size * 0.26, rowGap: size * 0.02, ...style }}>
    {words.map((x, i) => {
      const isKey = keys.some((k) => x.w.toLowerCase().startsWith(k.toLowerCase()));
      return (
        <span key={i} style={{ display: "inline-block", fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.02, letterSpacing: "-0.04em", color, ...wordStyle, ...(isKey ? keyStyle : null), ...blurIn(frame, x.f - lead, SPRING.snappy, size * 0.22, 14) }}>
          {show(x.w)}
        </span>
      );
    })}
  </div>
);

/** words of line `i` (1-based) between two word indices, for Kinetic */
export const wordsOf = (lines: { words: { f: number; w: string }[] }[], i: number, from = 0, to?: number) => lines[i - 1].words.slice(from, to);

export const blurOut = (frame: number, at: number, dur = 16, blur = 22): React.CSSProperties => {
  const k = ease.in(progress(frame, at, at + dur));
  return k <= 0 ? {} : { opacity: 1 - k, filter: `blur(${k * blur}px)`, transform: `scale(${1 - k * 0.04})` };
};

/** Animated film grain (seed changes every 2 frames) */
export const Grain: React.FC<{ frame: number; opacity?: number; freq?: number; blend?: React.CSSProperties["mixBlendMode"] }> = ({ frame, opacity = 0.16, freq = 0.9, blend = "multiply" }) => {
  const seed = Math.floor(frame / 2) % 6;
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: blend, pointerEvents: "none" }}>
      <svg width="1080" height="1920">
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Host photo (TatAvatar) with her own speech renderer; scale / stances can be animated per frame */
export const Host: React.FC<{ frame: number; host: HostId; keys: AvatarKey[]; words?: SpokenWord[]; speech?: React.FC<SpeechProps>; stances?: StanceKey[]; scale?: number; outline?: string; style?: React.CSSProperties }> = ({ frame, host, keys, words, speech, stances = [{ at: 0, s: "right" }], scale = 1, outline, style }) => (
  <AbsoluteFill style={style}>
    <TatAvatar frame={frame} keys={keys} words={words} speech={speech} dir={`quad/${host}`} fit={QUAD_FIT[host]} stances={stances} scale={scale} outline={outline} />
  </AbsoluteFill>
);

/** host pose photo url (public/quad/<host>/<pose>.png) */
export const posePhoto = (host: HostId, pose: string) => staticFile(`quad/${host}/${pose}.png`);

/* ───────── WebGL shaders (paper.design) inside Remotion: hold the frame until the shader has drawn ───────── */

/** Wrap a paper.design shader: delays the render until its WebGL mount exists and has painted twice */
/** waitImage: also wait until the shader's u_image is a real picture (LiquidMetal pre-processes its image asynchronously) */
export const ShaderGate: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; label?: string; waitImage?: boolean }> = ({ children, style, label = "shader", waitImage = false }) => {
  const [handle] = useState(() => delayRender(`styles26 ${label}`, { timeoutInMilliseconds: 60000 }));
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let done = false;
    let n = 0;
    const tick = () => {
      if (done) return;
      const el = ref.current;
      const host = el ? (Array.from(el.querySelectorAll("*")).find((x) => "paperShaderMount" in x) as (Element & { paperShaderMount?: { providedUniforms?: Record<string, unknown> } }) | undefined) : undefined;
      const img = host?.paperShaderMount?.providedUniforms?.u_image as HTMLImageElement | undefined;
      const mounted = Boolean(host) && (!waitImage || Boolean(img && img.naturalWidth > 1));
      if (mounted) n++;
      if (n >= 3) {
        done = true;
        continueRender(handle);
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return () => {
      if (!done) continueRender(handle);
      done = true;
    };
  }, [handle, waitImage]);
  return (
    <div ref={ref} style={{ position: "absolute", ...style }}>
      {children}
    </div>
  );
};

/** Load (and decode) an image before the frame is captured */
export const useImage = (src: string | null): HTMLImageElement | null => {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!src) return;
    const handle = delayRender(`image ${src}`, { timeoutInMilliseconds: 60000 });
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.src = src;
    im.decode()
      .then(() => setImg(im))
      .catch(() => setImg(null))
      .finally(() => continueRender(handle));
  }, [src]);
  return img;
};

export type TextImageSpec = {
  lines: string[];
  family: string;
  weight: number;
  size: number;
  w: number;
  h: number;
  lineHeight?: number;
  letterSpacing?: number; // em
  color?: string;
  align?: "left" | "center";
  italic?: boolean;
  /** top of the first line's em box */
  top?: number;
  left?: number;
  /** shrink the font so the widest line fits the image width */
  fit?: boolean;
  /** fill the image first (e.g. white for dithering) */
  bg?: string;
  /** vertical gradient fill of the text instead of `color` */
  gradient?: [string, string];
};

const textCache = new Map<string, Promise<HTMLImageElement>>();
/** Text drawn into an image (after its web font is loaded) - to feed shaders that need an image (liquid metal, fluted glass) */
export const useTextImage = (spec: TextImageSpec): HTMLImageElement | null => {
  const key = JSON.stringify(spec);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    const handle = delayRender(`text image ${spec.lines.join(" ")}`, { timeoutInMilliseconds: 60000 });
    let p = textCache.get(key);
    if (!p) {
      p = (async () => {
        const fontAt = (px: number) => `${spec.italic ? "italic " : ""}${spec.weight} ${px}px ${spec.family}`;
        await document.fonts.load(fontAt(spec.size), spec.lines.join(" "));
        const c = document.createElement("canvas");
        c.width = spec.w;
        c.height = spec.h;
        const ctx = c.getContext("2d")!;
        let size = spec.size;
        const spacing = (px: number) => ((ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${(spec.letterSpacing ?? 0) * px}px`);
        ctx.font = fontAt(size);
        spacing(size);
        if (spec.fit) {
          const widest = Math.max(...spec.lines.map((l) => ctx.measureText(l).width));
          const room = spec.w - 2 * (spec.left ?? 0) - 8;
          if (widest > room) {
            size = Math.floor((size * room) / widest);
            ctx.font = fontAt(size);
            spacing(size);
          }
        }
        if (spec.bg) {
          ctx.fillStyle = spec.bg;
          ctx.fillRect(0, 0, spec.w, spec.h);
        }
        if (spec.gradient) {
          const g = ctx.createLinearGradient(0, 0, 0, spec.h);
          g.addColorStop(0, spec.gradient[0]);
          g.addColorStop(1, spec.gradient[1]);
          ctx.fillStyle = g;
        } else ctx.fillStyle = spec.color ?? "#000";
        ctx.textBaseline = "top";
        ctx.textAlign = spec.align === "center" ? "center" : "left";
        const lh = (spec.lineHeight ?? 1) * size;
        const top = spec.top ?? (spec.h - lh * spec.lines.length) / 2;
        spec.lines.forEach((l, i) => ctx.fillText(l, spec.align === "center" ? spec.w / 2 : spec.left ?? 0, top + i * lh));
        const im = new Image();
        im.src = c.toDataURL("image/png");
        await im.decode();
        return im;
      })();
      textCache.set(key, p);
    }
    p.then((im) => setImg(im)).finally(() => continueRender(handle));
  }, [key]);
  return img;
};

const canvasCache = new Map<string, Promise<HTMLImageElement>>();
/** An image painted on a canvas once (gradients, maps) - to feed image shaders */
export const useCanvasImage = (key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): HTMLImageElement | null => {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    const handle = delayRender(`canvas image ${key}`, { timeoutInMilliseconds: 60000 });
    let p = canvasCache.get(key);
    if (!p) {
      p = (async () => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        draw(c.getContext("2d")!, w, h);
        const im = new Image();
        im.src = c.toDataURL("image/png");
        await im.decode();
        return im;
      })();
      canvasCache.set(key, p);
    }
    p.then((im) => setImg(im)).finally(() => continueRender(handle));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return img;
};

/* ───────── Glass refraction (SVG displacement) ───────── */

const mapCache = new Map<string, string>();
/** Displacement map of a rounded-rect glass slab: pixels near the rim sample towards the centre (lens edge).
 *  R / G = x / y offset (128 = none). bevel = width of the curved rim in px. */
export const glassMap = (w: number, h: number, r: number, bevel: number): string => {
  const key = `${w}x${h}r${r}b${bevel}`;
  const hit = mapCache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") return "";
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const im = ctx.createImageData(w, h);
  const hw = w / 2;
  const hh = h / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // signed distance to the rounded rect (negative inside)
      const px = x + 0.5 - hw;
      const py = y + 0.5 - hh;
      const qx = Math.abs(px) - (hw - r);
      const qy = Math.abs(py) - (hh - r);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const d = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
      let nx = 0;
      let ny = 0;
      if (-d < bevel) {
        // outward normal of the rounded rect
        if (qx > 0 && qy > 0) {
          const l = Math.hypot(qx, qy) || 1;
          nx = (qx / l) * Math.sign(px);
          ny = (qy / l) * Math.sign(py);
        } else if (qx > qy) nx = Math.sign(px);
        else ny = Math.sign(py);
        const t = 1 - Math.max(0, -d) / bevel; // 1 at the rim, 0 at the end of the bevel
        const m = t * t * (3 - 2 * t);
        nx *= m;
        ny *= m;
      }
      const o = (y * w + x) * 4;
      im.data[o] = Math.round(128 - nx * 127);
      im.data[o + 1] = Math.round(128 - ny * 127);
      im.data[o + 2] = 128;
      im.data[o + 3] = 255;
    }
  }
  ctx.putImageData(im, 0, 0);
  const url = c.toDataURL("image/png");
  mapCache.set(key, url);
  return url;
};

/** <svg> with the refraction filter; use `filter: url(#id)` on a layer of the same size as the slab */
export const GlassFilter: React.FC<{ id: string; w: number; h: number; r: number; bevel: number; strength: number }> = ({ id, w, h, r, bevel, strength }) => {
  const url = glassMap(w, h, r, bevel);
  return (
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <filter id={id} x="0" y="0" width={w} height={h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage href={url} x="0" y="0" width={w} height={h} preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
};

