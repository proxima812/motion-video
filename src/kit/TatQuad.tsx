import React from "react";
import { SPRING, lerp, springAt } from "../stage/motion";
import { TatAvatar, type AvatarKey, type Emotion, type SpeechProps, type SpokenWord } from "./TatAvatar";

// @the_tatarverse hosts in one reel ("quad" series: four; relay finale: four or six), standing in a row along the bottom
// edge, cut by it like TatAvatar. The left half looks right, the right half is mirrored and looks left - everyone faces the middle.
// The one who talks steps forward: bigger, a little toward the middle, in front, nods on her words, her word pills fly
// toward the middle. The others are smaller and listen (their own keys: listening / reaction poses).
// Pose rules stay TatAvatar's: a key every ~1.5-2 s by meaning, never the same photo twice in a row.
// Scene content stays above ~1380 px with four hosts (~1450 px with six): the speaker's pills float at ~1420-1600.
/** style = extra per-frame style of the slot (e.g. a host's own entrance), applied around her bottom center; speech = her own look of the spoken words */
export type QuadSlot = { keys: AvatarKey[]; words: SpokenWord[]; dir: string; fit?: Partial<Record<Emotion, number>>; style?: React.CSSProperties; speech?: React.FC<SpeechProps> };
export type QuadTurn = { from: number; who: number }; // who = slot index, -1 = nobody talks (all listen)

/** row layout by the number of hosts: slot centers, speaker / listener scale, step toward the middle */
const LAYOUTS: Record<number, { cx: number[]; talk: number; listen: number; step: number }> = {
  4: { cx: [150, 405, 675, 930], talk: 0.74, listen: 0.52, step: 24 },
  6: { cx: [104, 278, 452, 628, 802, 976], talk: 0.6, listen: 0.43, step: 16 },
};
const layoutOf = (n: number) => {
  if (LAYOUTS[n]) return LAYOUTS[n];
  const m = 90;
  return { cx: Array.from({ length: n }, (_, i) => (n === 1 ? 540 : m + (i * (1080 - 2 * m)) / (n - 1))), talk: Math.min(0.74, 3 / n), listen: Math.min(0.52, 2.1 / n), step: 16 };
};
export const QUAD_CX = LAYOUTS[4].cx;
const LEAD = 8; // the next speaker steps forward this many frames before her line

export const TatQuad: React.FC<{ frame: number; slots: readonly QuadSlot[]; turns: QuadTurn[]; frameW?: number; frameH?: number; outline?: string }> = ({ frame, slots, turns, frameW = 1080, frameH = 1920, outline }) => {
  const n = slots.length;
  const L = layoutOf(n);
  const i = turns.reduce((acc, t, k) => (frame >= t.from - LEAD ? k : acc), -1);
  // how much slot h is the speaker now, 0..1: a spring at every change of turn
  const focus = (h: number) => {
    if (i < 0) return turns[0]?.who === h ? 1 : 0;
    const cur = turns[i].who === h ? 1 : 0;
    const prev = i > 0 ? (turns[i - 1].who === h ? 1 : 0) : cur;
    return cur === prev ? cur : lerp(prev, cur, Math.min(1, springAt(frame, turns[i].from - LEAD, SPRING.smooth)));
  };
  return (
    <>
      {slots.map((s, h) => {
        const f = focus(h);
        const left = h < n / 2;
        const cx = (L.cx[h] * frameW) / 1080 + (left ? 1 : -1) * L.step * f;
        // the middle ones stand in front of the edge ones; the speaker in front of everyone
        const z = f > 0.5 ? 20 : Math.round(10 - Math.abs(h - (n - 1) / 2) * 2);
        return (
          <div key={h} style={{ position: "absolute", inset: 0, zIndex: z, ...s.style, transformOrigin: `${cx}px ${frameH}px` }}>
            <TatAvatar frame={frame} keys={s.keys} words={s.words} cx={cx} scale={lerp(L.listen, L.talk, f)} frameW={frameW} frameH={frameH} mirror={!left} dir={s.dir} fit={s.fit} outline={outline} speech={s.speech} />
          </div>
        );
      })}
    </>
  );
};
