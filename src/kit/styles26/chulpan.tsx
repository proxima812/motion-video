import React from "react";
import { AbsoluteFill } from "remotion";
import { palette } from "../presets";
import { ease, lerp, progress, springAt, SPRING } from "../../stage/motion";
import { blurIn, blurOut, Caption, GEIST, GEIST_MONO, Host, rgba, say } from "./shared";

// Chulpan - исследовательница, style 2026 «Bento lab»: modular bento tiles with soft depth, a dot-matrix (dither) wave,
// mono data labels typed in, a scan line that reveals tiles, tiles rearranging into the answer (layout morph).
// Palette family stays teal / slate / lagoon.

const P = palette("chulpan", "teal");
export const CHULPAN26_FRAMES = 420;
const INK = "#0C2A31";

const tile = (): React.CSSProperties => ({
  position: "absolute",
  borderRadius: 40,
  background: "rgba(255,255,255,0.82)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  border: `1px solid ${rgba(P.main, 0.12)}`,
  boxShadow: `inset 0 1px 0 #fff, 0 24px 50px -26px ${rgba(P.main, 0.4)}, 0 2px 6px ${rgba(P.main, 0.06)}`,
  overflow: "hidden",
});

const mono: React.CSSProperties = { fontFamily: `${GEIST_MONO}, monospace`, fontSize: 24, letterSpacing: "0.1em", textTransform: "uppercase", color: rgba(INK, 0.55) };

/** typed mono text */
const Typed: React.FC<{ frame: number; at: number; text: string; style?: React.CSSProperties; speed?: number }> = ({ frame, at, text, style, speed = 1.4 }) => {
  const n = Math.max(0, Math.floor((frame - at) / speed));
  const caret = n < text.length && frame >= at && Math.floor(frame / 8) % 2 === 0;
  return (
    <span style={style}>
      {text.slice(0, n)}
      {caret && <span style={{ color: P.vivid }}>▍</span>}
    </span>
  );
};

/** dot-matrix wave: grid of dots, size follows a moving sine (dither look) */
const DotWave: React.FC<{ frame: number; w: number; h: number; on: number }> = ({ frame, w, h, on }) => {
  const step = 18;
  const cols = Math.floor(w / step);
  const rows = Math.floor(h / step);
  const dots: React.ReactNode[] = [];
  for (let c = 0; c < cols; c++) {
    const v = 0.5 + 0.38 * Math.sin(c * 0.42 + frame * 0.09) + 0.12 * Math.sin(c * 1.3 - frame * 0.05);
    for (let r = 0; r < rows; r++) {
      const y = 1 - r / rows;
      const k = Math.max(0, Math.min(1, (v - y) * 6)) * on;
      if (k <= 0.02) continue;
      dots.push(<circle key={`${c}-${r}`} cx={c * step + step / 2} cy={r * step + step / 2} r={k * 6.5} fill={r % 3 === 0 ? P.vivid : P.main} opacity={0.35 + k * 0.65} />);
    }
  }
  return (
    <svg width={w} height={h}>
      {dots}
    </svg>
  );
};

type Box = { x: number; y: number; w: number; h: number };
const mix = (a: Box, b: Box, k: number): Box => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) });

export const Chulpan26: React.FC<{ frame: number }> = ({ frame }) => {
  const b = 220; // layout morph: tiles rearrange into the answer
  const m = ease.inOut(progress(frame, b, b + 36));
  const scanY = lerp(330, 1130, ease.inOut(progress(frame, 24, 96)));
  const shown = (y: number) => (frame < 24 ? 0 : scanY > y ? 1 : 0);
  // two layouts of the same tiles
  const A: Record<string, Box> = { saban: { x: 100, y: 400, w: 520, h: 420 }, tuy: { x: 640, y: 400, w: 340, h: 420 }, wave: { x: 100, y: 840, w: 880, h: 250 } };
  const B: Record<string, Box> = { saban: { x: 100, y: 400, w: 430, h: 220 }, tuy: { x: 550, y: 400, w: 430, h: 220 }, wave: { x: 100, y: 640, w: 880, h: 450 } };
  const box = (id: string) => mix(A[id], B[id], m);
  const pop = (id: string, y: number): React.CSSProperties => {
    const k = Math.min(1, springAt(frame, 24 + ((y - 330) / 800) * 72, SPRING.snappy));
    return { opacity: shown(y) ? k : 0, transform: `scale(${lerp(0.96, 1, k)})` };
  };
  const big = 1 - m; // big words shrink when the tiles turn into labels
  return (
    <AbsoluteFill style={{ background: "#F4F8F9", overflow: "hidden" }}>
      {/* dot grid paper */}
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${rgba(P.main, 0.16)} 1.6px, transparent 1.8px)`, backgroundSize: "28px 28px", backgroundPosition: "14px 14px" }} />
      {/* question */}
      <div style={{ position: "absolute", left: 100, right: 100, top: 210, ...blurOut(frame, 392) }}>
        <div style={{ ...mono, color: P.vivid, ...blurIn(frame, 0, SPRING.snappy, 8, 6) }}>
          <Typed frame={frame} at={2} text={frame < b ? "Вопрос 01 / этимология" : "Ответ / этимология"} />
        </div>
        <div style={{ fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 84, letterSpacing: "-0.045em", lineHeight: 1.05, color: INK, marginTop: 14, ...blurIn(frame, 8) }}>Почему «сабантуй»?</div>
      </div>
      {/* tile: сабан */}
      {(() => {
        const r = box("saban");
        return (
          <div style={{ ...tile(), left: r.x, top: r.y, width: r.w, height: r.h, ...pop("saban", A.saban.y) }}>
            <div style={{ position: "absolute", left: 36, top: 32, ...mono }}>
              <Typed frame={frame} at={40} text="тат. сабан" />
            </div>
            <div style={{ position: "absolute", left: 34, bottom: lerp(110, 30, m), fontFamily: `${GEIST}, sans-serif`, fontWeight: 700, fontSize: lerp(130, 84, m), letterSpacing: "-0.05em", lineHeight: 1, color: P.main }}>сабан</div>
            <div style={{ position: "absolute", left: 36, bottom: 40, ...mono, fontSize: 28, color: INK, opacity: big }}>= плуг</div>
            <div style={{ position: "absolute", right: 30, top: 28, ...mono, fontSize: 22, color: P.vivid }}>/sɑˈbɑn/</div>
          </div>
        );
      })()}
      {/* tile: туй */}
      {(() => {
        const r = box("tuy");
        return (
          <div style={{ ...tile(), left: r.x, top: r.y, width: r.w, height: r.h, background: m < 0.5 ? P.main : "rgba(255,255,255,0.82)", ...pop("tuy", A.tuy.y) }}>
            <div style={{ position: "absolute", left: 32, top: 32, ...mono, color: m < 0.5 ? rgba("#ffffff", 0.7) : rgba(INK, 0.55) }}>
              <Typed frame={frame} at={54} text="тат. туй" />
            </div>
            <div style={{ position: "absolute", left: 30, bottom: lerp(110, 30, m), fontFamily: `${GEIST}, sans-serif`, fontWeight: 700, fontSize: lerp(130, 84, m), letterSpacing: "-0.05em", lineHeight: 1, color: m < 0.5 ? "#fff" : P.main }}>туй</div>
            <div style={{ position: "absolute", left: 32, bottom: 40, ...mono, fontSize: 28, color: "#fff", opacity: big }}>= праздник</div>
          </div>
        );
      })()}
      {/* tile: dot-matrix wave -> the answer */}
      {(() => {
        const r = box("wave");
        return (
          <div style={{ ...tile(), left: r.x, top: r.y, width: r.w, height: r.h, ...pop("wave", A.wave.y) }}>
            <div style={{ position: "absolute", left: 0, bottom: 0, opacity: lerp(1, 0.35, m) }}>
              <DotWave frame={frame} w={r.w} h={Math.min(r.h - 72, 250)} on={Math.min(1, progress(frame, 70, 120))} />
            </div>
            <div style={{ position: "absolute", left: 36, top: 30, ...mono }}>{frame < b ? "Весна · полевые работы" : "Вывод"}</div>
            {frame >= b + 10 && (
              <div style={{ position: "absolute", left: 36, right: 36, top: 84, fontFamily: `${GEIST}, sans-serif`, fontWeight: 600, fontSize: 66, letterSpacing: "-0.04em", lineHeight: 1.06, color: INK, ...blurIn(frame, b + 14) }}>
                Праздник плуга: <span style={{ color: P.vivid }}>конец весенних</span> полевых работ
              </div>
            )}
          </div>
        );
      })()}
      {/* scan line */}
      {frame >= 24 && frame <= 100 && (
        <div style={{ position: "absolute", left: 60, right: 60, top: scanY, height: 3, background: P.vivid, boxShadow: `0 0 24px 6px ${rgba(P.vivid, 0.45)}`, opacity: 1 - progress(frame, 92, 100) }} />
      )}
      <Host frame={frame} host="chulpan" keys={[{ at: 0, e: "curious" }, { at: 100, e: "thinking" }, { at: b, e: "inspired" }, { at: 320, e: "delighted" }]} />
      <Caption
        frame={frame}
        words={frame < b ? say(40, "Сабан - это плуг, туй - праздник", 12) : say(b + 16, "Праздник плуга, конец посевной", 12)}
        y={1150}
        font={{ fontFamily: `${GEIST_MONO}, monospace`, fontWeight: 500, fontSize: 34 }}
        box={{ background: "rgba(255,255,255,0.9)", border: `1px solid ${rgba(P.main, 0.18)}`, borderRadius: 18, padding: "16px 26px", boxShadow: `0 18px 40px -24px ${rgba(P.main, 0.5)}` }}
        word={(a, s) => ({ color: a ? "#fff" : s ? INK : rgba(INK, 0.3), background: a ? P.vivid : "transparent", borderRadius: 8, padding: "0 6px" })}
      />
    </AbsoluteFill>
  );
};
