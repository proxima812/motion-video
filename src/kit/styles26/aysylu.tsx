import React from "react";
import { AbsoluteFill } from "remotion";
import { FlutedGlass, LiquidMetal } from "@paper-design/shaders-react";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { TatAvatar, type AvatarKey, type SpeechProps, type StanceKey } from "../TatAvatar";
import { QUAD_FIT } from "../quadFit";
import { ease, lerp, progress, springAt, SPRING } from "../../stage/motion";
import { GEIST, GEIST_MONO, rgba, say, ShaderGate, useCanvasImage, useTextImage } from "./shared";

// Aysylu - стилистка, style 2026 «Runway». World: a photo studio behind ribbed (fluted) glass in fuchsia light.
// Signature: the look is revealed - a fluted glass partition slides off her; the topic word is liquid chrome
// behind her head like a magazine masthead; camera flashes cut the beats; a viewfinder frames the shot.
// Her words leave her as fashion tags pinned to her look. Story: look -> detail -> punchline.
// Palette family stays fuchsia / cherry / noir.

const COND = loadOswald("normal", { weights: ["500", "700"], subsets: ["latin", "cyrillic"] }).fontFamily;
const P = { main: "#8C1453", vivid: "#D62A7E", glow: "#F4B3D2", pale: "#FDF0F6" }; // Aysylu fuchsia (src/kit/presets/aysylu.tsx)
export const AYSYLU26_FRAMES = 450;
const INK = "#1F1D24";

const L1 = say(20, "Тюбетейка снова в моде.", 12);
const L2 = say(188, "Бархат, золотая вышивка, белая рубашка.", 13);
const L3 = say(338, "Это не прошлое, это стиль!", 12);
const WORDS = [...L1, ...L2, ...L3];
const B2 = 172;
const B3 = 326;
const KEYS: AvatarKey[] = [{ at: 0, e: "proud" }, { at: L1[2].f, e: "wink" }, { at: L2[0].f, e: "explaining" }, { at: L2[3].f, e: "thumbs-up" }, { at: L3[0].f, e: "arms-crossed" }, { at: L3[4].f, e: "proud" }];
const STANCES: StanceKey[] = [{ at: 0, s: "right" }];

/* ───────── studio: fluted glass over fuchsia light (shader) ───────── */
const Studio: React.FC<{ frame: number }> = ({ frame }) => {
  const light = useCanvasImage("aysylu-light", 540, 960, (ctx, w, h) => {
    ctx.fillStyle = "#FBEAF2";
    ctx.fillRect(0, 0, w, h);
    const blob = (x: number, y: number, r: number, c: string) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c);
      g.addColorStop(1, "rgba(251,234,242,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    blob(w * 0.78, h * 0.22, w * 0.55, "rgba(214,42,126,0.85)");
    blob(w * 0.15, h * 0.5, w * 0.5, "rgba(244,179,210,0.95)");
    blob(w * 0.6, h * 0.78, w * 0.6, "rgba(255,255,255,0.9)");
    blob(w * 0.3, h * 0.12, w * 0.35, "rgba(140,20,83,0.55)");
  });
  if (!light) return <AbsoluteFill style={{ background: "#FBEAF2" }} />;
  return (
    <ShaderGate style={{ inset: 0 }} label="aysylu fluted">
      <FlutedGlass speed={0} frame={(frame / 60) * 1000} image={light} colorBack="#FBEAF2" colorShadow="#8C1453" colorHighlight="#FFFFFF" size={0.42} distortion={0.55} shift={0.2 * Math.sin(frame / 90)} blur={0.15} edges={0.25} highlights={0.18} shadows={0.12} angle={0} fit="cover" scale={1} width={1080} height={1920} />
    </ShaderGate>
  );
};

/** liquid chrome word (shader on the type), e.g. the masthead behind her head */
const Chrome: React.FC<{ frame: number; text: string; x: number; y: number; w: number; h: number; at: number; font?: string; weight?: number; tint?: string }> = ({ frame, text, x, y, w, h, at, font = COND, weight = 700, tint = "#FFE3F1" }) => {
  const img = useTextImage({ lines: [text], family: font, weight, size: h * 0.9, w, h, color: "#000", align: "center", fit: true, letterSpacing: 0.01 });
  const k = ease.outExpo(progress(frame, at, at + 30));
  if (!img) return null;
  return (
    <ShaderGate style={{ left: x, top: y, width: w, height: h, opacity: Math.min(1, k * 1.4), transform: `scale(${lerp(1.12, 1, k)})`, filter: "drop-shadow(0 4px 2px rgba(80,10,40,0.25)) drop-shadow(0 26px 30px rgba(80,10,40,0.22))" }} label={`chrome ${text}`} waitImage>
      <LiquidMetal speed={0} frame={(frame / 60) * 1000} image={img} colorBack="#00000000" colorTint={tint} repetition={3} softness={0.2} shiftRed={0.4} shiftBlue={0.5} distortion={0.12} contour={0.45} angle={80} fit="contain" scale={1} width={w} height={h} />
    </ShaderGate>
  );
};

/** vertical ribs displacement (fluted glass partition in front of her) */
const ribsMap = (() => {
  let url = "";
  return () => {
    if (url || typeof document === "undefined") return url;
    const c = document.createElement("canvas");
    c.width = 1080;
    c.height = 4;
    const ctx = c.getContext("2d")!;
    const im = ctx.createImageData(1080, 4);
    for (let x = 0; x < 1080; x++) {
      const ph = (x % 40) / 40;
      const v = Math.round(128 + 120 * Math.sin(ph * Math.PI * 2));
      for (let y = 0; y < 4; y++) {
        const o = (y * 1080 + x) * 4;
        im.data[o] = v;
        im.data[o + 1] = 128;
        im.data[o + 2] = 128;
        im.data[o + 3] = 255;
      }
    }
    ctx.putImageData(im, 0, 0);
    url = c.toDataURL("image/png");
    return url;
  };
})();

const NoSpeech: React.FC<SpeechProps> = () => null;

/** the fluted partition slides off her: inside it she is seen through ribs */
const Partition: React.FC<{ frame: number; scale: number }> = ({ frame, scale }) => {
  const x = lerp(60, 1120, ease.inOut(progress(frame, 30, 84)));
  if (x >= 1080) return null;
  const W = 760;
  return (
    <div style={{ position: "absolute", left: x, top: 0, width: W, height: 1920, overflow: "hidden" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="aysylu-ribs" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage href={ribsMap()} x="0" y="0" width="1080" height="1920" preserveAspectRatio="none" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="46" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(252,236,244,0.92), rgba(248,222,236,0.92))" }} />
      <div style={{ position: "absolute", left: -x, top: 0, width: 1080, height: 1920, filter: "url(#aysylu-ribs) blur(1.5px)", opacity: 0.85 }}>
        <TatAvatar frame={frame} keys={KEYS} words={WORDS} speech={NoSpeech} dir="quad/aysylu" fit={QUAD_FIT.aysylu} stances={STANCES} scale={scale} outline="#fff" />
      </div>
      {/* ribs: light and shade of every flute */}
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0px, rgba(255,255,255,0) 10px, rgba(140,20,83,0.06) 30px, rgba(255,255,255,0.4) 40px)", mixBlendMode: "soft-light" }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 6, background: "linear-gradient(90deg, rgba(255,255,255,0.95), rgba(255,255,255,0))" }} />
    </div>
  );
};

/** camera viewfinder: corners, focus box on her face, exposure line */
const Viewfinder: React.FC<{ frame: number; face: { x: number; y: number }; on: number; at?: number; hideAt?: number }> = ({ frame, face, on, at = 24, hideAt = 120 }) => {
  const lock = springAt(frame, at, SPRING.snappy);
  const blink = frame < at + 16 ? (Math.floor(frame / 6) % 2 ? 0.4 : 1) : 1;
  const c = (x: number, y: number, sx: number, sy: number, k: number) => (
    <div style={{ position: "absolute", left: x, top: y, width: 46 * k, height: 46 * k, borderLeft: sx < 0 ? undefined : `3px solid ${INK}`, borderRight: sx < 0 ? `3px solid ${INK}` : undefined, borderTop: sy < 0 ? undefined : `3px solid ${INK}`, borderBottom: sy < 0 ? `3px solid ${INK}` : undefined, transform: `translate(${sx < 0 ? -100 : 0}%, ${sy < 0 ? -100 : 0}%)` }} />
  );
  const fb = lerp(260, 190, Math.min(1, lock));
  return (
    <AbsoluteFill style={{ opacity: on, pointerEvents: "none" }}>
      {c(56, 150, 1, 1, 1)}
      {c(1024, 150, -1, 1, 1)}
      {c(56, 1880, 1, -1, 1)}
      {c(1024, 1880, -1, -1, 1)}
      <div style={{ position: "absolute", left: 100, top: 176, display: "flex", gap: 26, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 22, letterSpacing: "0.1em", color: INK }}>
        <span style={{ color: P.vivid }}>● REC</span>
        <span>ISO 100</span>
        <span>1/250</span>
        <span>f/2.8</span>
      </div>
      <div style={{ position: "absolute", left: face.x - fb / 2, top: face.y - fb / 2, width: fb, height: fb, opacity: blink * (1 - progress(frame, hideAt, hideAt + 20)) * (frame >= at - 6 ? 1 : 0) }}>
        {c(0, 0, 1, 1, 0.5)}
        {c(fb, 0, -1, 1, 0.5)}
        {c(0, fb, 1, -1, 0.5)}
        {c(fb, fb, -1, -1, 0.5)}
      </div>
    </AbsoluteFill>
  );
};

const Flash: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const k = frame < at ? 0 : Math.max(0, 1 - (frame - at) / 12);
  return k > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: k ** 1.5 }} /> : null;
};

/** material swatch cards (B2) */
const Swatch: React.FC<{ frame: number; at: number; x: number; kind: "velvet" | "gold" | "shirt" | "plain"; label: string; n: string; y?: number; color?: string; h?: number; children?: React.ReactNode }> = ({ frame, at, x, kind, label, n, y = 520, color = "#fff", h = 420, children }) => {
  const k = ease.outExpo(progress(frame, at, at + 22));
  if (k <= 0) return null;
  const face: React.CSSProperties =
    kind === "velvet"
      ? { background: `radial-gradient(120% 70% at 30% 20%, #E8479A, ${P.main} 45%, #4A0628 100%)` }
      : kind === "gold"
        ? { background: "radial-gradient(120% 80% at 40% 30%, #6B0E3E, #3A0420)" }
        : kind === "shirt"
          ? { background: "repeating-linear-gradient(0deg, #FFFFFF 0 3px, #F2EFF2 3px 4px), #fff" }
          : { background: `linear-gradient(160deg, rgba(255,255,255,0.25), rgba(255,255,255,0) 40%), ${color}` };
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 270, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 60}px)` }}>
      <div style={{ position: "relative", height: h, borderRadius: 26, padding: 6, background: "linear-gradient(135deg, #FFFFFF, #B9B3C2 30%, #FFFFFF 50%, #8E879A 75%, #F4F2F6)", boxShadow: `0 30px 50px -24px ${rgba(P.main, 0.5)}` }}>
        <div style={{ position: "absolute", inset: 6, borderRadius: 21, overflow: "hidden", ...face }}>
          {kind === "velvet" && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.35) 45%, rgba(255,255,255,0) 60%)" }} />}
          {children}
          {kind === "gold" && (
            <svg width="258" height="408" viewBox="0 0 258 408" style={{ position: "absolute", inset: 0 }}>
              {[0, 1, 2].map((r) =>
                [0, 1].map((c) => {
                  const cx = 66 + c * 126 + (r % 2) * 0;
                  const cy = 80 + r * 126;
                  return (
                    <g key={`${r}-${c}`} transform={`translate(${cx} ${cy})`} fill="none" stroke="#E3B75A" strokeWidth={3} strokeLinecap="round">
                      <path d="M0 40 C -22 18, -20 -14, 0 -36 C 20 -14, 22 18, 0 40 Z" />
                      <path d="M0 40 C -30 30, -44 6, -40 -16 C -26 -6, -14 12, 0 40" />
                      <path d="M0 40 C 30 30, 44 6, 40 -16 C 26 -6, 14 12, 0 40" />
                      <path d="M0 40 L 0 58 M -14 56 C -6 50, 6 50, 14 56" />
                    </g>
                  );
                }),
              )}
            </svg>
          )}
          {kind === "shirt" && (
            <svg width="258" height="408" viewBox="0 0 258 408" style={{ position: "absolute", inset: 0 }}>
              <path d="M129 0 L 129 408" stroke="#E2DEE6" strokeWidth={3} />
              <path d="M60 0 L 129 120 L 198 0" fill="none" stroke="#D8D3DC" strokeWidth={4} />
              {[160, 230, 300, 370].map((y) => (
                <circle key={y} cx={129} cy={y} r={7} fill="#fff" stroke="#CFC9D4" strokeWidth={2} />
              ))}
            </svg>
          )}
        </div>
      </div>
      <div style={{ marginTop: 18, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 22, letterSpacing: "0.12em", color: P.vivid }}>{n}</div>
      <div style={{ marginTop: 4, fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 36, lineHeight: 1.05, letterSpacing: "-0.02em", color: INK }}>{label}</div>
    </div>
  );
};

/* ───────── speech: fashion tags pinned to her look ───────── */
const ANCHORS = [
  { dx: -150, dy: -80 }, // hair
  { dx: 110, dy: 70 }, // hair on the far side
  { dx: 60, dy: 270 }, // jacket lapel
];
const Tags: React.FC<SpeechProps> = ({ frame, words, head, headX, dirAt, size }) => (
  <>
    {words.map((w, i) => {
      const d = frame - w.f;
      const LIFE = 40;
      if (d < 0 || d > LIFE || w.w.length < 2) return null;
      const dir = dirAt(w.f, i);
      const a = ANCHORS[i % 3];
      const ax = headX(w.f) + dir * a.dx * size;
      const ay = head.y + a.dy * size;
      const reach = ease.outExpo(Math.min(1, d / 14));
      const fade = progress(d, LIFE - 10, LIFE);
      const lx = ax + dir * (150 + (i % 2) * 40) * size;
      const ly = ay - 60 * size;
      const ex = lerp(ax, lx, reach);
      const ey = lerp(ay, ly, reach);
      const pulse = 1 + 0.5 * Math.max(0, 1 - d / 10);
      return (
        <React.Fragment key={i}>
          <svg width="1080" height="1920" style={{ position: "absolute", left: 0, top: 0, opacity: 1 - fade }}>
            <line x1={ax} y1={ay} x2={ex} y2={ey} stroke="#fff" strokeWidth={2.5} />
            <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={INK} strokeWidth={1.2} />
          </svg>
          <div style={{ position: "absolute", left: ax - 9 * pulse, top: ay - 9 * pulse, width: 18 * pulse, height: 18 * pulse, borderRadius: "50%", background: "#fff", boxShadow: `0 0 0 3px ${P.vivid}, 0 0 14px ${rgba(P.vivid, 0.6)}`, opacity: 1 - fade }} />
          <div style={{ position: "absolute", left: ex, top: ey, transform: `translate(${dir > 0 ? 0 : -100}%, -50%)`, opacity: Math.min(1, d / 5) * (1 - fade), display: "flex", alignItems: "center", gap: 10 * size, background: "#fff", borderRadius: 10 * size, padding: `${8 * size}px ${16 * size}px`, boxShadow: `0 12px 24px -12px ${rgba(P.main, 0.5)}`, whiteSpace: "nowrap" }}>
            <span style={{ width: 10 * size, height: 10 * size, background: P.vivid, borderRadius: 2 }} />
            <span style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 34 * size, letterSpacing: "-0.01em", color: INK }}>{w.w}</span>
          </div>
        </React.Fragment>
      );
    })}
  </>
);

export const Aysylu26: React.FC<{ frame: number }> = ({ frame }) => {
  const toB2 = Math.min(1, springAt(frame, B2, SPRING.smooth));
  const toB3 = Math.min(1, springAt(frame, B3, SPRING.smooth));
  const scale = lerp(lerp(1.25, 1, toB2), 1.25, toB3);
  const w = 540 * scale;
  const face = { x: 100 + w / 2 + 10 * scale, y: 1920 - 590 * scale + 40 * scale + 120 * scale };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#FBEAF2" }}>
      <Studio frame={frame} />
      {/* beat 1: masthead behind her head */}
      {frame < B2 + 4 && (
        <>
          {/* magazine cover: masthead, issue line, the topic in chrome behind her head */}
          <div style={{ position: "absolute", left: 96, right: 96, top: 214, textAlign: "center", fontFamily: `${COND}, sans-serif`, fontWeight: 700, fontSize: 200, lineHeight: 0.9, letterSpacing: "-0.01em", color: INK, opacity: progress(frame, 76, 80) }}>TATARVERSE</div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 412, display: "flex", justifyContent: "space-between", fontFamily: `${GEIST_MONO}, monospace`, fontSize: 22, letterSpacing: "0.16em", color: INK, opacity: progress(frame, 80, 86) }}>
            <span>№ 01 · ЗИМА 2026</span>
            <span style={{ color: P.vivid }}>LOOK 01</span>
          </div>
          <Chrome frame={frame} text="ТЮБЕТЕЙКА" x={40} y={1010} w={1000} h={330} at={L1[0].f - 6} />
          {/* cover lines */}
          <div style={{ position: "absolute", left: 100, top: 520, fontFamily: `${COND}, sans-serif`, lineHeight: 0.98, color: INK }}>
            {["КАК НОСИТЬ", "ТЮБЕТЕЙКУ", "В 2026"].map((l, i) => (
              <div key={l} style={{ fontWeight: i === 2 ? 700 : 500, fontSize: i === 2 ? 76 : 60, color: i === 2 ? P.vivid : INK, opacity: progress(frame, 92 + i * 6, 98 + i * 6), transform: `translateX(${(1 - ease.outExpo(progress(frame, 92 + i * 6, 112 + i * 6))) * -40}px)` }}>
                {l}
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 100, top: 880, display: "inline-flex", background: P.vivid, color: "#fff", padding: "10px 22px", fontFamily: `${COND}, sans-serif`, fontWeight: 700, fontSize: 52, letterSpacing: "0.04em", opacity: progress(frame, L1[2].f, L1[2].f + 4), transform: `rotate(-3deg) translateX(${(1 - ease.outExpo(progress(frame, L1[2].f, L1[2].f + 16))) * -60}px)` }}>СНОВА В МОДЕ</div>
        </>
      )}
      {/* beat 2: how to wear it - material cards on flashes */}
      {frame >= B2 && frame < B3 + 4 && (
        <>
          <div style={{ position: "absolute", left: 100, top: 230, fontFamily: `${COND}, sans-serif`, fontWeight: 700, fontSize: 150, lineHeight: 0.9, letterSpacing: "-0.01em", color: INK, opacity: progress(frame, B2 + 2, B2 + 6) }}>КАК НОСИТЬ</div>
          <div style={{ position: "absolute", left: 104, top: 384, fontFamily: `${GEIST_MONO}, monospace`, fontSize: 24, letterSpacing: "0.16em", color: P.vivid, opacity: progress(frame, B2 + 8, B2 + 14) }}>ТРИ ДЕТАЛИ ОБРАЗА</div>
          <Swatch frame={frame} at={L2[0].f} x={100} kind="velvet" label="бархат" n="01" />
          <Swatch frame={frame} at={L2[1].f} x={405} kind="gold" label="золотая вышивка" n="02" />
          <Swatch frame={frame} at={L2[3].f} x={710} kind="shirt" label="белая рубашка" n="03" />
        </>
      )}
      {/* beat 3: punchline - "not the past" struck out, STYLE in chrome */}
      {frame >= B3 && (
        <>
          <div style={{ position: "absolute", left: 100, top: 520, fontFamily: `${COND}, sans-serif`, fontWeight: 500, fontSize: 120, lineHeight: 1, color: INK, opacity: progress(frame, L3[1].f - 2, L3[1].f + 4) }}>
            не прошлое
            <div style={{ position: "absolute", left: -8, top: 62, height: 10, width: `${ease.out(progress(frame, L3[2].f + 4, L3[2].f + 16)) * 104}%`, background: P.vivid, transform: "rotate(-3deg)" }} />
          </div>
          <Chrome frame={frame} text="СТИЛЬ" x={40} y={780} w={1000} h={420} at={L3[4].f - 4} />
        </>
      )}
      <AbsoluteFill>
        <TatAvatar frame={frame} keys={KEYS} words={WORDS} speech={Tags} dir="quad/aysylu" fit={QUAD_FIT.aysylu} stances={STANCES} scale={scale} outline="#fff" />
      </AbsoluteFill>
      <Partition frame={frame} scale={scale} />
      <Viewfinder frame={frame} face={face} on={1 - progress(frame, B2 - 10, B2)} />
      <Flash frame={frame} at={B2} />
      <Flash frame={frame} at={L2[1].f} />
      <Flash frame={frame} at={L2[3].f} />
      <Flash frame={frame} at={L3[4].f - 4} />
    </AbsoluteFill>
  );
};

/* ───────── exports for reels (relay look: src/kit/styles26/look.ts) ───────── */
const RIB_STEPS = [52, 40, 28, 18, 9, 3];
/** her world: the fluted-glass studio + rib filters her entrance uses */
export const AysyluWorld: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill>
    <svg width="0" height="0" style={{ position: "absolute" }}>
      {RIB_STEPS.map((sc, i) => (
        <filter key={i} id={`aysylu-ribs-e${i}`} x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage href={ribsMap()} x="0" y="0" width="1080" height="1920" preserveAspectRatio="none" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale={sc} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      ))}
    </svg>
    <Studio frame={frame} />
  </AbsoluteFill>
);
export { Chrome, Flash, Swatch, Viewfinder };
export const AysyluSpeech = Tags;
export const AYSYLU = { P, INK, COND };
/** scene transition: flash cut in (overexposed -> normal) with a glide, quick cut out */
export const aysyluScene = (frame: number, [a, b]: readonly [number, number]): React.CSSProperties => {
  const i = a === 0 ? 1 : ease.outExpo(progress(frame, a - 2, a + 18));
  const o = progress(frame, b - 2, b + 6);
  if (i <= 0 || o >= 1) return { opacity: 0 };
  const flash = a === 0 ? 0 : Math.max(0, 1 - (frame - a) / 10);
  return { opacity: Math.min(1, i * 2) * (1 - o), transform: `translateX(${(1 - i) * 70}px)`, filter: flash > 0 ? `brightness(${1 + flash * 0.9})` : undefined };
};
/** her entrance: she comes into focus through fluted glass (ribs fade out), exit: glides off the runway */
export const aysyluHost = {
  enter: (f: number, at: number): React.CSSProperties => {
    const k = progress(f, at - 4, at + 22);
    if (k >= 1) return {};
    const step = Math.min(RIB_STEPS.length - 1, Math.floor(k * RIB_STEPS.length));
    return { opacity: Math.min(1, k * 3), filter: `url(#aysylu-ribs-e${step}) brightness(${1 + (1 - k) * 0.5})` };
  },
  exit: (f: number, at: number): React.CSSProperties => {
    const k = ease.in(progress(f, at, at + 12));
    return { opacity: 1 - k, transform: `translateX(${-k * 120}px)` };
  },
};
/** kurai flower of the Bashkortostan flag: seven petals */
export const KurayFlower: React.FC<{ frame: number; at: number; size: number; color?: string }> = ({ frame, at, size, color = "#E3B75A" }) => (
  <svg width={size} height={size} viewBox="-120 -120 240 240" style={{ overflow: "visible" }}>
    {Array.from({ length: 7 }, (_, i) => {
      const k = ease.outExpo(progress(frame, at + i * 4, at + i * 4 + 18));
      return (
        <g key={i} transform={`rotate(${(360 / 7) * i - 90}) scale(${k})`} opacity={k}>
          <path d="M0 -14 C 22 -40, 26 -78, 0 -104 C -26 -78, -22 -40, 0 -14 Z" fill={color} />
          <path d="M0 -24 L 0 -90" stroke="rgba(255,255,255,0.6)" strokeWidth={2.5} />
        </g>
      );
    })}
    <circle r={16} fill={color} opacity={progress(frame, at, at + 10)} />
  </svg>
);
/** kashmau (married Bashkir woman's headdress): coral lattice + a row of coins; `parts` reveal from `at` */
export const Kashmau: React.FC<{ frame: number; at: number; w?: number }> = ({ frame, at, w = 560 }) => {
  const k = (d: number, len = 16) => ease.outExpo(progress(frame, at + d, at + d + len));
  const coins = Array.from({ length: 11 }, (_, i) => 70 + i * 42);
  return (
    <svg width={w} height={w * 0.72} viewBox="0 0 560 400" style={{ overflow: "visible" }}>
      <path d="M60 250 C 60 90, 500 90, 500 250 Z" fill="#2A1020" opacity={k(0)} />
      {[0, 1, 2, 3].map((r) => (
        <g key={r} opacity={k(10 + r * 5)}>
          {Array.from({ length: 13 - r * 2 }, (_, i) => {
            const t = (i + 0.5) / (13 - r * 2);
            const x = 80 + r * 40 + t * (400 - r * 80);
            const yy = 236 - r * 34 - Math.sin(t * Math.PI) * (60 - r * 6);
            return <circle key={i} cx={x} cy={yy} r={9} fill="#D9413A" stroke="#8E1E1A" strokeWidth={1.5} />;
          })}
        </g>
      ))}
      {coins.map((x, i) => (
        <g key={x} opacity={k(34 + i * 2, 10)}>
          <line x1={x} y1={250} x2={x} y2={268} stroke="#B8893A" strokeWidth={2} />
          <circle cx={x} cy={286} r={19} fill="url(#ks-gold)" stroke="#8C6714" strokeWidth={2} />
          <circle cx={x} cy={286} r={11} fill="none" stroke="#8C6714" strokeWidth={1.4} />
        </g>
      ))}
      <defs>
        <linearGradient id="ks-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6DE9C" />
          <stop offset="0.5" stopColor="#C8963A" />
          <stop offset="1" stopColor="#F3D995" />
        </linearGradient>
      </defs>
    </svg>
  );
};
