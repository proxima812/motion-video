import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ease, progress } from "../stage/motion";
import { Camera, type CamKey, type Lens } from "./camera";
import { ReelShell, type Range, type SceneDef, type Sfx, type Vo } from "./reel";
import { AVATAR, TatAvatar, type AvatarKey, type SpeechProps, type SpokenWord, type Stance, type StanceKey } from "./TatAvatar";
import { TatQuad, type QuadSlot, type QuadTurn } from "./TatQuad";
import { QUAD_FIT, type HostId } from "./quadFit";
import { INK, PARAGRAPH } from "./design";
import { PRESETS } from "./presets";
import type { Palette } from "./presets/types";
import type { Line } from "./talk";

// «Эстафета» (relay, first: V80 «Кто такие татары»; six hosts: V81 «Кто такие башкиры»): the @the_tatarverse hosts take turns in one reel.
// The reel is cut into host segments; inside her segment everything is in her preset: the background (Bg), scene
// transitions (motion.scene), headings and elements (Title + her exports), the camera manner (HOST_CAM) and her own
// way into and out of the frame (motion.host). Graphics-only scenes (`solo`) send the host out while her voice goes on.
// Hosts wear a white sticker outline (StickerCover look). An optional finale gathers them in a row (TatQuad: 4 or 6),
// each popping in her own way on her line. Voice: scripts/talk.py (who: ahu | alicja | kamilya | aysylu | chulpan).
// Rules: .claude/skills/new-v/SKILL.md «Эстафета».

export type RelaySeg = {
  host: HostId;
  /** frames of the segment: her background, her avatar (minus solo scenes) */
  range: Range;
  pal: Palette;
  keys: AvatarKey[];
  stances?: StanceKey[];
};
/** host = whose preset transition the scene uses; solo = graphics only, the host leaves the frame */
export type RelayScene = { range: Range; El: React.FC<{ frame: number }>; host: HostId; solo?: boolean };
export type RelayFinale = {
  range: Range;
  /** left to right (4 or 6 hosts) */
  order: readonly HostId[];
  keys: Partial<Record<HostId, AvatarKey[]>>;
  /** frame each host pops in */
  at: Partial<Record<HostId, number>>;
};
/** A host's look in the relay that replaces her preset (e.g. the style-2026 worlds, src/kit/styles26/look.ts):
 *  Bg = her world behind the scenes, scene = transition of her scenes, host = her way in / out of the frame,
 *  speech = how her spoken words leave her. Anything left out falls back to her preset. */
export type HostMotion = { enter: (f: number, at: number) => React.CSSProperties; exit: (f: number, at: number) => React.CSSProperties };
export type RelayLook = { Bg?: React.FC<{ frame: number }>; scene?: (frame: number, range: Range) => React.CSSProperties; host?: HostMotion; speech?: React.FC<SpeechProps> };

export type RelayCfg = {
  lines: Line[];
  end: number;
  music: string;
  /** music volume [under the voice, between lines] */
  musicLevel?: readonly [number, number];
  segs: RelaySeg[];
  scenes: RelayScene[];
  sfx: Sfx[];
  finale?: RelayFinale;
  /** outline color of the hosts; null = none */
  outline?: string | null;
  /** per-host looks over the presets (style-2026 relays: STYLE26_LOOK) */
  look?: Partial<Record<HostId, RelayLook>>;
};

/** Camera manner of each host (new-v SKILL «Камера»): lens, float px, aperture */
export const HOST_CAM: Record<HostId, { lens: Lens; float: number; aperture: number }> = {
  ahu: { lens: "tele", float: 3, aperture: 8 },
  kamilya: { lens: "tele", float: 2.5, aperture: 3 },
  alicja: { lens: "tele", float: 6, aperture: 13 },
  // Aysylu: a fashion shoot - shallow focus, the camera glides along the runway (truck) and racks focus to the detail
  aysylu: { lens: "tele", float: 4, aperture: 11 },
  // Chulpan: a lab - deep focus, precise moves (pedestal down the notes, slow push into the detail)
  chulpan: { lens: "tele", float: 2, aperture: 4 },
};

/** Scene camera in the host's manner; keys = moves (slowPush, rackFocus, arc, whip...) */
export const HostCam: React.FC<{ frame: number; host: HostId; keys?: CamKey[]; focus?: number; aperture?: number; lens?: Lens; float?: number; children: React.ReactNode }> = ({ frame, host, keys = [], focus = 1, aperture, lens, float, children }) => {
  const c = HOST_CAM[host];
  return (
    <Camera frame={frame} keys={keys} lens={lens ?? c.lens} float={float ?? c.float} aperture={aperture ?? c.aperture} focus={focus}>
      {children}
    </Camera>
  );
};

const merge = (a: React.CSSProperties, b: React.CSSProperties): React.CSSProperties => ({
  ...a,
  ...b,
  opacity: Number(a.opacity ?? 1) * Number(b.opacity ?? 1),
  transform: [a.transform, b.transform].filter(Boolean).join(" ") || undefined,
  filter: [a.filter, b.filter].filter(Boolean).join(" ") || undefined,
});

const FALLBACK = {
  enter: (f: number, at: number): React.CSSProperties => ({ opacity: progress(f, at, at + 12) }),
  exit: (f: number, at: number): React.CSSProperties => ({ opacity: 1 - progress(f, at, at + 12) }),
};
const hostMotion = (h: HostId, look?: Partial<Record<HostId, RelayLook>>) => look?.[h]?.host ?? PRESETS[h].motion.host ?? FALLBACK;
const OUT = 30; // frames an exit may take

/** the host's wrapper style at frame f for her visible intervals [enter, exit); null = she is not in the frame */
const showStyle = (f: number, host: HostId, shows: Range[], look?: Partial<Record<HostId, RelayLook>>): React.CSSProperties | null => {
  const m = hostMotion(host, look);
  for (const [a, b] of shows) {
    if (f < a - 8 || f >= b + OUT) continue;
    const e = m.enter(f, a);
    return f >= b ? merge(e, m.exit(f, b)) : e;
  }
  return null;
};

const SIDE_X: Record<Stance, number> = { right: 100 + AVATAR.w / 2, left: 1080 - 100 - AVATAR.w / 2, center: 540 };
const stanceAt = (st: StanceKey[], f: number): Stance => st.reduce<Stance>((s, k) => (f >= k.at ? k.s : s), st[0].s);

/** visible intervals of a segment: its range minus the solo scenes inside it */
const showsOf = (seg: RelaySeg, scenes: RelayScene[]): Range[] => {
  const cuts = scenes
    .filter((s) => s.solo && s.range[0] < seg.range[1] && s.range[1] > seg.range[0])
    .map((s) => s.range)
    .sort((x, y) => x[0] - y[0]);
  const out: Range[] = [];
  let a = seg.range[0];
  for (const [s0, s1] of cuts) {
    if (s0 > a) out.push([a, s0]);
    a = Math.max(a, s1);
  }
  if (a < seg.range[1]) out.push([a, seg.range[1]]);
  return out;
};
const inside = (f: number, rs: Range[]) => rs.some(([a, b]) => f >= a && f < b);
/** TatAvatar slides up from its first key by itself: start that key a second early, the wrapper does the entrance */
const early = (keys: AvatarKey[]): AvatarKey[] => (keys.length ? [{ ...keys[0], at: keys[0].at - 60 }, ...keys.slice(1)] : keys);

/** frames each host's exit takes (motion.host.exit): at a hand-over she is gone before the next host comes in */
const HOST_OUT: Record<HostId, number> = { ahu: 10, kamilya: 24, alicja: 16, aysylu: 12, chulpan: 14 };

/** background in-fade per host (frames around the segment start) */
const BG_IN: Record<HostId, number> = { ahu: 8, kamilya: 24, alicja: 18, aysylu: 8, chulpan: 14 };

export const RelayReel: React.FC<{ cfg: RelayCfg }> = ({ cfg }) => {
  const { lines, end, music, musicLevel = [0.06, 0.12], segs, scenes, sfx, finale, outline = "#fff", look } = cfg;
  const vo: Vo[] = React.useMemo(() => lines.map(({ src, from, dur }) => ({ src, from, dur })), [lines]);
  const scenesDef: SceneDef[] = React.useMemo(() => scenes.map(({ range, El }) => ({ range, El })), [scenes]);
  const hostOf = React.useMemo(() => new Map(scenes.map((s) => [`${s.range[0]}:${s.range[1]}`, s.host])), [scenes]);
  const transition = React.useCallback(
    (frame: number, range: Range) => {
      const h = hostOf.get(`${range[0]}:${range[1]}`) ?? "ahu";
      return (look?.[h]?.scene ?? PRESETS[h].motion.scene)(frame, range);
    },
    [hostOf, look],
  );

  // per segment: visible intervals, her words while she is in the frame, early first key
  const segData = React.useMemo(
    () =>
      segs.map((seg, i) => {
        const shows = showsOf(seg, scenes);
        // hand-over straight to the next host (no graphics scene between): leave before her segment starts
        const last = shows[shows.length - 1];
        if (last && i < segs.length - 1 && last[1] === seg.range[1]) shows[shows.length - 1] = [last[0], last[1] - HOST_OUT[seg.host]];
        const words: SpokenWord[] = lines
          .filter((l) => l.who === seg.host && l.from >= seg.range[0] && l.from < seg.range[1])
          .flatMap((l) => l.words)
          .filter((w) => inside(w.f, shows));
        return { seg, shows, words, keys: early(seg.keys), stances: seg.stances?.length ? seg.stances : [{ at: 0, s: "right" as Stance }] };
      }),
    [segs, scenes, lines],
  );

  const fin = React.useMemo(() => {
    if (!finale) return null;
    const ls = lines.filter((l) => l.from >= finale.range[0] && l.from < finale.range[1]);
    const turns: QuadTurn[] = ls.map((l) => ({ from: l.from, who: finale.order.indexOf(l.who as HostId) }));
    const words = Object.fromEntries(finale.order.map((h) => [h, ls.filter((l) => l.who === h).flatMap((l) => l.words)])) as Record<HostId, SpokenWord[]>;
    const keys = Object.fromEntries(finale.order.map((h) => [h, early(finale.keys[h] ?? [{ at: finale.range[0], e: "neutral" }])])) as Record<HostId, AvatarKey[]>;
    return { turns, words, keys };
  }, [finale, lines]);

  const Bgs: React.FC = React.useCallback(() => {
    const frame = useCurrentFrame();
    return (
      <>
        {segs.map((s, i) => {
          const a = s.range[0];
          const len = BG_IN[s.host];
          const t = i === 0 ? 1 : ease.inOut(progress(frame, a - len / 2, a + len / 2));
          const next = segs[i + 1];
          if (t <= 0 || (next && frame >= next.range[0] + BG_IN[next.host] / 2)) return null;
          const W = look?.[s.host]?.Bg;
          const B = PRESETS[s.host].Bg;
          return (
            <AbsoluteFill key={i} style={{ opacity: t }}>
              {W ? <W frame={frame} /> : <B pal={s.pal} />}
            </AbsoluteFill>
          );
        })}
      </>
    );
  }, [segs, look]);

  const Hosts: React.FC<{ frame: number }> = React.useCallback(
    ({ frame }) => (
      <>
        {segData.map(({ seg, shows, words, keys, stances }) => {
          const st = showStyle(frame, seg.host, shows, look);
          if (!st) return null;
          const cx = SIDE_X[stanceAt(stances, frame)];
          return (
            <AbsoluteFill key={seg.range[0]} style={{ ...st, transformOrigin: `${cx}px 1920px` }}>
              <TatAvatar frame={frame} keys={keys} words={words} stances={stances} dir={`quad/${seg.host}`} fit={QUAD_FIT[seg.host]} outline={outline ?? undefined} speech={look?.[seg.host]?.speech} />
            </AbsoluteFill>
          );
        })}
        {finale && fin && frame >= finale.range[0] - 8 && (
          <TatQuad
            frame={frame}
            turns={fin.turns}
            outline={outline ?? undefined}
            slots={finale.order.map(
              (h): QuadSlot => ({
                keys: fin.keys[h],
                words: fin.words[h],
                dir: `quad/${h}`,
                fit: QUAD_FIT[h],
                style: frame < (finale.at[h] ?? finale.range[0]) - 8 ? { opacity: 0 } : hostMotion(h, look).enter(frame, finale.at[h] ?? finale.range[0]),
                speech: look?.[h]?.speech,
              }),
            )}
          />
        )}
      </>
    ),
    [segData, finale, fin, outline, look],
  );

  return (
    <AbsoluteFill style={{ background: "#fff", fontFamily: PARAGRAPH.fontFamily, color: INK }}>
      <ReelShell scenes={scenesDef} headlines={[]} vo={vo} sfx={sfx} duration={end} music={music} musicLevel={musicLevel} overlay={Hosts} bg={<Bgs />} transition={transition} pad={[14, 16]} />
    </AbsoluteFill>
  );
};
