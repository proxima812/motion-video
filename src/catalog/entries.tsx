import React from "react";
import { ArrowRight, Bell, BookOpen, Building2, CalendarDays, Music, Newspaper, Check, Flame, Globe, Handshake, Heart, Landmark, Laugh, MessageCircle, Play, Share2, Sparkles, Users } from "lucide-react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { TactileButton, TactileGlassWord, TactilePromptInput, TactileSwitch, TactileTabs } from "tactile-glass-ui";
import { AchievementPop } from "@/components/remocn/achievement-pop";
import { ContributionHeatmap } from "@/components/remocn/contribution-heatmap";
import { GitHubSponsors } from "@/components/remocn/github-sponsors";
import { TestimonialStack } from "@/components/remocn/testimonial-stack";
import { UnitGrid } from "@/components/remocn/unit-grid";
import { AnalyticsFunnel } from "@/components/remocn/analytics-funnel";
import { Caret } from "@/components/remocn/caret";
import { ChatGpt } from "@/components/remocn/chat-gpt";
import { CompactStat } from "@/components/remocn/compact-stat";
import { Confetti } from "@/components/remocn/confetti";
import { CrashZoom } from "@/components/remocn/crash-zoom";
import { CrewOfOne } from "@/components/remocn/crew-of-one";
import { DotMap } from "@/components/remocn/dot-map";
import { ExplodedView } from "@/components/remocn/exploded-view";
import { FlashSweep } from "@/components/remocn/flash-sweep";
import { FontCycle } from "@/components/remocn/font-cycle";
import { FractionSplit } from "@/components/remocn/fraction-split";
import { GridMontage } from "@/components/remocn/grid-montage";
import { HalftoneCut } from "@/components/remocn/halftone-cut";
import { CheckIcon } from "@/components/remocn/icon-check";
import { ImpactShake } from "@/components/remocn/impact-shake";
import { LongVowel } from "@/components/remocn/long-vowel";
import { NumberSplit } from "@/components/remocn/number-split";
import { ParallaxDepth } from "@/components/remocn/parallax-depth";
import { PhoneScroll } from "@/components/remocn/phone-scroll";
import { PromptRestyle } from "@/components/remocn/prompt-restyle";
import { PromptToApp } from "@/components/remocn/prompt-to-app";
import { QuadtreeMark } from "@/components/remocn/quadtree-mark";
import { RankClimb } from "@/components/remocn/rank-climb";
import { ScreenshotTour } from "@/components/remocn/screenshot-tour";
import { SearchReveal } from "@/components/remocn/search-reveal";
import { ShaderWarp } from "@/components/remocn/shader-warp";
import { ShaderWarpCream } from "@/components/remocn/shader-warp-cream";
import { ShardsToGrid } from "@/components/remocn/shards-to-grid";
import { SpeedrunTimer } from "@/components/remocn/speedrun-timer";
import { TelegramChatFlow } from "@/components/remocn/telegram-chat-flow";
import { TileWave } from "@/components/remocn/tile-wave";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card as UiCard, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GshFlat } from "@/lib/remocn/gsh/gsh-ground";
import { DOT_ORBIT_VARIANTS, DotOrbitBg, type DotOrbitVariant } from "../kit/DotOrbitBg";
import { TatAvatar, type AvatarKey, type Emotion, type SpokenWord, type StanceKey } from "../kit/TatAvatar";
import { TatQuad } from "../kit/TatQuad";
import { Ahu26, AHU26_FRAMES, Alicja26, ALICJA26_FRAMES, Aysylu26, AYSYLU26_FRAMES, Chulpan26, CHULPAN26_FRAMES, Kamilya26, KAMILYA26_FRAMES } from "../kit/styles26";
import { QUAD_FIT, type QuadHost } from "../kit/quadFit";
import { TatDuo, type Turn } from "../kit/TatDuo";
import { GLASS, K, count, shake } from "../kit/reel";
import { Outro } from "../outro/Outro";
import { TatarverseOutro } from "../outro/TatarverseOutro";
import { Cover } from "../cover/Cover";
import { Odometer } from "../ui/Odometer";
import { SPRING, ease, progress, springAt } from "../stage/motion";
import { Big, Header, Headline, Mark, Paragraph, Said, Strike, Words } from "./own/text";
import { HEADING, INK, NUMBER, PARAGRAPH } from "../kit/design";
import { AiBubble, Bubble, Browser, Card, Chip, Meter, Pill, StatTile, Stamp, Sticker, Terminal } from "./own/surfaces";
import { CheckCircle, DbIcon, Verdict, Wordmark } from "./own/icons";
import { GlassPlate, PLATE } from "./own/glass";
import { DotGrid, InterScope, PowerOff, Pointer, Punch, ScaleFill, WebScale } from "./own/fx";
import { PRESETS, PRESET_IDS } from "../kit/presets";
import { RotaryDial, Smear, keyed } from "./own/dial";
import { Camera, Layer, arc, flyThrough, pedestal, pullBack, rackFocus, slowPush, truck, whip, type CamKey, type Lens } from "../kit/camera";
import { BallSwarm, LetterSwarm, Phrases } from "./own/swarm";
import { HaloType } from "./own/halo";
import { CursorCards, PromptBar, WordWall } from "./own/workspace";
import type { SwarmKey } from "./own/swarm";
import type { CursorCard, WallWord } from "./own/workspace";
import { DealSheet, EmojiShot, GlassTitle, OldFilm, OrbitCaption, OrbitRing, SkyBg, type OrbitItem } from "./own/posts";

// Every component of the catalog with a demo. Pick one in Studio: Playground -> props -> name.
// Groups: own = our components (src/catalog/own, being restyled to src/kit/design.ts),
// shared = our components already shared under src/kit, src/ui, src/scenes, src/stage, src/outro, src/cover,
// remocn / tactile / shadcn / paper = third-party libraries (style them through props, not by editing the library).

export type Group = "own" | "shared" | "remocn" | "tactile" | "shadcn" | "paper";
export type Entry = {
  id: string;
  group: Group;
  /** what it is and when to reach for it */
  use: string;
  /** where it lives / where it was taken from */
  source: string;
  /** demo length (60 fps) */
  frames?: number;
  /** stage behind the demo: Dot Orbit (default for own/shared), white, or nothing (full-frame components) */
  bg?: "orbit" | "white" | "none";
  /** Tactile WebGL components need the engine paint gate */
  tactile?: boolean;
  render: (frame: number) => React.ReactNode;
};

// Stand-in for a video's accent color in demos (each reel passes its own)
const ACCENT = "#6E33CC";

/** Demo layout: content centered in the safe zone */
const Mid: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> = ({ children, gap = 40, style }) => (
  <AbsoluteFill style={{ padding: "150px 100px", alignItems: "center", justifyContent: "center", flexDirection: "column", gap, ...style }}>{children}</AbsoluteFill>
);
/** Design-system surface for web UI drawn at native size and scaled by `s` (WebScale): radius and shadow divided by s */
const webSurface = (s: number): React.CSSProperties => ({ background: "#fff", border: "none", borderRadius: 24 / s, boxShadow: `${-1 / s}px ${-6 / s}px ${55 / s}px ${-11 / s}px rgba(144, 142, 142, 0.2)`, color: INK, fontFamily: PARAGRAPH.fontFamily });
const webHeading: React.CSSProperties = { fontFamily: HEADING.fontFamily, color: INK, fontWeight: 400 };
const Gsh: React.FC<{ children: React.ReactNode }> = ({ children }) => <GshFlat.Provider value="#FFFFFF">{children}</GshFlat.Provider>;

const { violet: VIOLET, emerald: EMERALD, sunset: SUNSET, ocean: OCEAN, smoke: SMOKE } = PLATE;

const AVATAR_KEYS: AvatarKey[] = [
  { at: 0, e: "smile-green" },
  { at: 150, e: "confident-emerald" },
  { at: 300, e: "kalpak-green" },
];
const STANCES: StanceKey[] = [
  { at: 0, s: "right" },
  { at: 150, s: "left" },
  { at: 300, s: "center" },
];
const SAMPLE: Omit<SpokenWord, "f">[] = [
  { w: "Знакомьтесь" },
  { w: "tatarverse.cc", accent: ACCENT },
  { w: "каталог" },
  { w: "татарских" },
  { w: "центров", accent: ACCENT },
  { w: "по" },
  { w: "всему" },
  { w: "миру", accent: ACCENT },
];
const SPOKEN: SpokenWord[] = Array.from({ length: 22 }, (_, i) => ({ f: 20 + i * 20, ...SAMPLE[i % SAMPLE.length] }));
// two hosts in turns: Ahu 0-150, Alicja 150-300, Ahu again
const DUO_TURNS: Turn[] = [
  { from: 0, who: 0 },
  { from: 150, who: 1 },
  { from: 300, who: 0 },
];
const duoWords = (who: 0 | 1) => SPOKEN.filter((w) => (w.f >= 150 && w.f < 300 ? 1 : 0) === who);

// demo items of the orbit rings
const RING_PEOPLE: OrbitItem[] = [
  ...["cat", "chimp", "official", "selfie", "shrek"].map((n) => ({ src: staticFile(`outro/${n}.jpg`) })),
  { src: staticFile("tatarverse/avatar/portrait-green.png"), bg: "#CDEBDD" },
  { emoji: "🦊", bg: "#FFE3C7" },
];
const RING_THINGS: OrbitItem[] = ["🪗", "🌷", "🐎", "🥟", "🫖", "🏹", "📖"].map((emoji) => ({ emoji }));

// demo data of the motion graphics (dial, swarms, wall, cursors)
const DIAL_KEYS = [
  { at: 0, to: 0 },
  { at: 50, to: 195 },
  { at: 120, to: 387 },
  { at: 180, to: 483 },
  { at: 230, to: 533 },
  { at: 300, to: 692 },
  { at: 360, to: 954 },
];
const SWARM_KEYS: SwarmKey[] = [
  { at: 0, form: "hidden" },
  { at: 70, form: "scatter", count: 4 },
  { at: 170, form: "scatter", count: 8 },
  { at: 250, form: "scatter", count: 26 },
  { at: 330, form: "ring" },
  { at: 400, form: "arc", count: 16 },
  { at: 460, form: "cluster" },
  { at: 520, form: "trail", count: 22 },
  { at: 590, form: "dots", count: 3 },
];
const SWARM_PHRASES = [
  { at: 0, text: "Некоторые вещи" },
  { at: 40, text: "просто..." },
  { at: 70, text: "*Несправедливы*" },
  { at: 120, text: "Ждать неделями" },
  { at: 170, text: "Застрять" },
  { at: 200, text: "Застрять на *ожидании*" },
  { at: 250, text: "Мы знаем *способ лучше*" },
  { at: 330, text: "Без *лишнего ожидания*" },
  { at: 400, text: "Только *свои* люди" },
  { at: 460, text: "и *дела*, которые делаются" },
  { at: 590, text: "tatarverse.cc" },
];
const WALL_WORDS: WallWord[] = [
  { text: "Культура", icon: "🎭" },
  { text: "Язык", icon: "📚" },
  { text: "Музыка", icon: "🪗" },
  { text: "Еда", icon: "🥟" },
  { text: "Спорт", icon: "🏹" },
  { text: "Праздники", icon: "🌷" },
  { text: "Медиа", icon: "📺" },
  { text: "Игры", icon: "🎲" },
];
const CURSOR_CARDS: CursorCard[] = [
  { title: "Сабантуй 2027", sub: "Таблица", icon: CalendarDays, tint: "#E3F3EA", who: "Чулпан", color: "#2F6FE0", x: 340, y: 520 },
  { title: "Словарь", sub: "PDF", icon: BookOpen, tint: "#FBE7E1", who: "Камиля", color: "#B33A3A", x: 740, y: 690 },
  { title: "Песни на вечер", sub: "Плейлист", icon: Music, tint: "#EEE7FA", who: "Алия", color: "#6E33CC", x: 330, y: 1250 },
  { title: "Афиша", sub: "Notion", icon: Newspaper, tint: "#FFF3D6", who: "Ильдар", color: "#1D8F5A", x: 740, y: 1420 },
];


/* Camera demos: one layered set (backdrop z 5, ghost number z 2.4, subject z 1, foreground z 0.4-0.6) under every move */
const CamBackdrop: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(1500px 1300px at 32% 38%, ${ACCENT}2A, transparent 70%), radial-gradient(1400px 1400px at 72% 66%, #E2B0072E, transparent 70%), #fff` }}>
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(${INK}30 6px, transparent 6.5px)`, backgroundSize: "140px 140px" }} />
  </AbsoluteFill>
);
const CamSubject: React.FC<{ word?: string; num?: string }> = ({ word = "дорого", num = "4K" }) => (
  <Mid gap={56}>
    <Big size={124}>
      Камера
      <br />
      <b>{word}</b>
    </Big>
    <StatTile label="бюджет кадра" tone={ACCENT}>{num}</StatTile>
  </Mid>
);
const CamSet: React.FC<{ word?: string; num?: string; x?: number; fg?: boolean; near?: boolean }> = ({ word, num, x = 0, fg = true, near }) => (
  <>
    <Layer z={2.4} x={x}>
      <Mid>
        <div style={{ ...NUMBER, fontSize: 620, color: `${ACCENT}14`, marginTop: -620 }}>{num ?? "4K"}</div>
      </Mid>
    </Layer>
    <Layer z={1} x={x}>
      <CamSubject word={word} num={num} />
    </Layer>
    {fg && (
      <>
        <Layer z={near ? 0.32 : 0.6} x={x - (near ? 110 : 330)} y={near ? -150 : 560}>
          <Mid><Pill icon={Sparkles} accent={ACCENT}>боке</Pill></Mid>
        </Layer>
        <Layer z={near ? 0.38 : 0.5} x={x + (near ? 120 : 320)} y={near ? 170 : -600}>
          <Mid><Pill icon={Flame}>глубина</Pill></Mid>
        </Layer>
        <Layer z={near ? 0.44 : 0.7} x={x + (near ? -40 : 250)} y={near ? 300 : 700}>
          <Mid><Pill icon={Heart} accent={ACCENT}>параллакс</Pill></Mid>
        </Layer>
      </>
    )}
  </>
);
const CamDemo: React.FC<{ frame: number; keys: CamKey[]; lens?: Lens; float?: number; aperture?: number; focus?: number; children?: React.ReactNode }> = ({ frame, keys, lens = "tele", float = 4, aperture = 9, focus, children }) => (
  <Camera frame={frame} keys={keys} lens={lens} float={float} aperture={aperture} focus={focus}>
    <Layer z={5} bleed="auto">
      <CamBackdrop />
    </Layer>
    {children ?? <CamSet />}
  </Camera>
);
// Relay (kit/relay): each host comes into the frame her own way (preset motion.host), white sticker outline; then all four in a row
const RELAY_ORDER: QuadHost[] = ["ahu", "kamilya", "chulpan", "alicja"];
const RELAY_POSE: Partial<Record<QuadHost, Emotion>> = { ahu: "point-up", kamilya: "hand-on-heart", chulpan: "victory", alicja: "heart-hands" };
const RELAY_SEG = 80;
const RelayDemo: React.FC<{ frame: number }> = ({ frame }) => {
  const i = Math.floor(frame / RELAY_SEG);
  if (i < 4) {
    const h = RELAY_ORDER[i];
    const P = PRESETS[h];
    const a = i * RELAY_SEG;
    const m = P.motion.host;
    const st = !m ? {} : frame < a + RELAY_SEG - 16 ? m.enter(frame, a + 2) : m.exit(frame, a + RELAY_SEG - 16);
    return (
      <>
        <P.Bg pal={P.palettes[0]} />
        <P.Title text={`*${P.name}* ${P.role}`} frame={frame} at={a + 8} pal={P.palettes[0]} size={96} top={300} />
        <AbsoluteFill style={{ ...st, transformOrigin: "370px 1920px" }}>
          <TatAvatar frame={frame} keys={[{ at: -60, e: RELAY_POSE[h] ?? "neutral" }]} dir={`quad/${h}`} fit={QUAD_FIT[h]} stances={[{ at: 0, s: "right" }]} outline="#fff" />
        </AbsoluteFill>
      </>
    );
  }
  const a = 4 * RELAY_SEG;
  return (
    <TatQuad
      frame={frame}
      outline="#fff"
      turns={RELAY_ORDER.map((_, k) => ({ from: a + k * 20, who: k }))}
      slots={RELAY_ORDER.map((h, k) => ({ keys: [{ at: -60, e: RELAY_POSE[h] ?? "neutral" }], words: [], dir: `quad/${h}`, fit: QUAD_FIT[h], style: frame < a + k * 20 - 8 ? { opacity: 0 } : (PRESETS[h].motion.host?.enter(frame, a + k * 20) ?? {}) }))}
    />
  );
};

const camEntry = (id: string, use: string, frames: number, render: (f: number) => React.ReactNode): Entry => ({ id, group: "shared", use, source: "kit/camera", frames, bg: "white", render });
const CAMERA_ENTRIES: Entry[] = [
  camEntry("cam-push", "Медленный наезд (главная «дорогая» камера): объект 1 → 1.07 за 4 с, передний план растет быстрее — объем. Под каждым тезисом.", 300, (f) => <CamDemo frame={f} keys={slowPush({ at: 20, dur: 260 })} />),
  camEntry("cam-pull-back", "Отъезд-раскрытие: старт близко, камера оседает назад, появляется окружение. Финал, кульминация.", 240, (f) => <CamDemo frame={f} keys={pullBack({ at: 10, dur: 200 })} />),
  camEntry("cam-arc", "Короткая дуга вокруг объекта (12-15°): фон уходит в одну сторону, передний план в другую. Аватар, объект, число.", 360, (f) => <CamDemo frame={f} keys={[...arc({ at: 0, to: -7, dur: 1, ease: "cut" }), ...arc({ at: 20, dur: 320, to: 7 })]} />),
  camEntry("cam-truck", "Параллакс-проезд вбок: слои на разной глубине расходятся, плоская сцена становится объемной.", 300, (f) => <CamDemo frame={f} keys={[{ at: 0, x: -140, ease: "cut" }, ...truck({ at: 20, dur: 260, to: 140 })]} />),
  camEntry("cam-pedestal", "Вертикальный проезд (крейн): камера поднимается и раскрывает заголовок или число.", 260, (f) => <CamDemo frame={f} keys={[{ at: 0, y: 420, ease: "cut" }, ...pedestal({ at: 20, dur: 220, to: 0 })]} />),
  camEntry("cam-rack-focus", "Перевод фокуса: передний план → объект → фон → объект. Акцент без новых элементов.", 360, (f) => <CamDemo frame={f} aperture={14} keys={[...slowPush({ at: 0, dur: 360, to: 1.04 }), ...rackFocus({ at: 0, to: 0.55, dur: 1, ease: "cut" }), ...rackFocus({ at: 70, to: 1 }), ...rackFocus({ at: 170, to: 5 }), ...rackFocus({ at: 260, to: 1 })]} />),
  camEntry("cam-float", "Парящая камера: дрейф 6 px и еле заметный крен, кадр никогда не стоит мертво. Фон для любых сцен.", 480, (f) => <CamDemo frame={f} float={6} keys={[]} />),
  camEntry("cam-whip", "Whip pan с настоящим motion blur: следующая сцена стоит справа (Layer x), камера рывком переезжает. Максимум один на ролик.", 240, (f) => (
    <CamDemo frame={f} keys={[...slowPush({ at: 0, dur: 110, to: 1.04 }), ...whip({ at: 110, to: 1500 }), { at: 110, dur: 30, push: 1, ease: "settle" }]}>
      <CamSet />
      <CamSet x={1500} word="кинематограф" num="24" fg={false} />
    </CamDemo>
  )),
  camEntry("cam-fly-through", "Пролет сквозь передний план: плашки у самого объектива размыты и тают, когда камера проходит мимо, — к объекту.", 300, (f) => (
    <CamDemo frame={f} lens="standard" aperture={8} keys={flyThrough({ at: 20, dur: 260, to: 1.32 })}>
      <CamSet near />
    </CamDemo>
  )),
];

export const ENTRIES: Entry[] = [
  /* ───────── styles 2026 (drafts): a new look per host, src/kit/styles26 ───────── */
  ...([
    ["style26-ahu-liquid-glass", "Ahu (эксперт), стиль 2026 «Liquid Glass»: настоящее преломление - стеклянная плита гнет огромную цифру, данные в колбах с жидкостью, слова выходят из нее в «динамической капсуле».", "ahu", AHU26_FRAMES, Ahu26],
    ["style26-alicja-scrapbook", "Alicja (подруга), стиль 2026 «Скрапбук»: бумага, полароиды, скотч, живые рисованные линии, стоп-моушн «на двойках», слова - рукописные клочки бумаги из ее речи.", "alicja", ALICJA26_FRAMES, Alicja26],
    ["style26-kamilya-museum", "Камиля (хранительница), стиль 2026 «Музей»: свет галереи, витрина с экспонатом, золотое тиснение жидким металлом, слова - таблички аудиогида.", "kamilya", KAMILYA26_FRAMES, Kamilya26],
    ["style26-aysylu-runway", "Айсылу (стилистка), стиль 2026 «Подиум»: раскрытие из-за рифленого стекла, жидкий хром в буквах, вспышки, слова - теги на ее образе.", "aysylu", AYSYLU26_FRAMES, Aysylu26],
    ["style26-chulpan-xray", "Чулпан (исследовательница), стиль 2026 «Рентген слова»: линза показывает корни слова, дизеринг-сканы, слова расшифровываются из шума.", "chulpan", CHULPAN26_FRAMES, Chulpan26],
  ] as const).map(([id, use, host, frames, C]): Entry => ({ id, group: "own", use, source: `kit/styles26/${host}`, frames, bg: "none", render: (f) => <C frame={f} /> })),
  /* ───────── the design system itself ───────── */
  {
    id: "design-system",
    group: "shared",
    use: "Сводка дизайн-системы: заголовок Inter, абзац Raleway, карточка с числом, плашки, аватар со стойками.",
    source: "kit/design + kit/TatAvatar",
    frames: 450,
    render: (f) => (
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 100, right: 100, top: 150, display: "flex", flexDirection: "column", gap: 40 }}>
          <div style={{ ...HEADING, fontSize: 92 }}>
            Привет, это <b>Сара</b>
          </div>
          <Paragraph>
            Абзацы Raleway <b>важное</b> жирным
          </Paragraph>
          <Card style={{ display: "flex", alignItems: "center", gap: 36 }}>
            <div style={{ ...NUMBER, fontSize: 120 }}>410</div>
            <div style={{ ...PARAGRAPH, fontSize: 34, lineHeight: 1.2 }}>
              центров в <span style={{ ...NUMBER, fontSize: 34 }}>53</span> странах
            </div>
          </Card>
          <div style={{ display: "flex", gap: 24 }}>
            {["Казань", "Берлин", "Нью-Йорк"].map((c) => (
              <Pill key={c}>{c}</Pill>
            ))}
          </div>
        </div>
        <TatAvatar frame={f} keys={AVATAR_KEYS} words={SPOKEN} stances={STANCES} />
      </AbsoluteFill>
    ),
  },
  /* ───────── own: text ───────── */
  {
    id: "words",
    group: "own",
    use: "Фраза по словам: каждое слово поднимается с блюром; *слово* = жирное ключевое.",
    source: "kit/reel → catalog/own/text",
    render: (f) => (
      <Mid>
        <div style={{ ...HEADING, fontSize: 96, textAlign: "center" }}>
          <Words text="Найди *своих* по всему миру" frame={f} at={10} stagger={8} />
        </div>
      </Mid>
    ),
  },
  {
    id: "said",
    group: "own",
    use: "Слова появляются ровно в момент, когда их произносят (тайминги из words.ts), hi-слова акцентом.",
    source: "v18 → catalog/own/text",
    render: (f) => (
      <Mid>
        <div style={{ ...HEADING, fontSize: 84, textAlign: "center" }}>
          <Said
            frame={f}
            words={[
              { w: "Это", at: 4 },
              { w: "изменит", at: 19 },
              { w: "то", at: 54 },
              { w: "как", at: 74 },
              { w: "ты", at: 83 },
              { w: "ищешь", at: 96 },
              { w: "своих", at: 111, hi: true },
            ]}
          />
        </div>
      </Mid>
    ),
  },
  {
    id: "headline",
    group: "own",
    use: "Сменяющийся заголовок сверху, он же субтитры без звука.",
    source: "kit/reel → catalog/own/text",
    render: (f) => (
      <Headline
        frame={f}
        items={[
          { from: 0, text: "Первый *тезис* ролика" },
          { from: 100, text: "Второй тезис" },
          { from: 200, text: "И *финал*" },
        ]}
      />
    ),
  },
  {
    id: "strike",
    group: "own",
    use: "«Нет / не то»: выделение как у текста на телефоне, все краснеет, рядом красный крестик.",
    source: "v13–v15 → catalog/own/text",
    render: (f) => (
      <Mid>
        <div style={{ ...HEADING, fontSize: 96 }}>
          <Strike frame={f} at={30}>
            исчезаем
          </Strike>
        </div>
      </Mid>
    ),
  },
  {
    id: "mark",
    group: "own",
    use: "Акцент на слове: выделение как у текста на телефоне (ручки с точками, от начала до конца), потом слово и заливка в акцентный фиолетовый. Без иконок.",
    source: "strike → catalog/own/text",
    render: (f) => (
      <Mid>
        <div style={{ ...HEADING, fontSize: 96, textAlign: "center" }}>
          Найди <Mark frame={f} at={30} color={ACCENT}>своих</Mark>
        </div>
      </Mid>
    ),
  },
  {
    id: "big",
    group: "own",
    use: "Огромная центральная фраза-панчлайн.",
    source: "v16 → catalog/own/text",
    render: () => (
      <Mid>
        <Big>
          Один <b>человек</b>
        </Big>
      </Mid>
    ),
  },
  {
    id: "header",
    group: "own",
    use: "Заголовок сцены сверху поверх полноэкранного компонента.",
    source: "v17 → catalog/own/text",
    render: (f) => <Header frame={f} at={10}>Стек <b>вайб-проекта</b></Header>,
  },

  /* ───────── own: surfaces ───────── */
  {
    id: "card",
    group: "own",
    use: "Базовая карточка в стиле reui (белая, тонкая рамка #E5E5E5, радиус 32, shadow-xs, отступ 40).",
    source: "kit/reel → catalog/own/surfaces",
    render: () => (
      <Mid>
        <Card style={{ width: 880, fontSize: 40 }}>Карточка с <b>контентом</b></Card>
      </Mid>
    ),
  },
  {
    id: "pill",
    group: "own",
    use: "Маленький тег / подпись: текст 500, иконка по смыслу.",
    source: "kit/reel → catalog/own/surfaces",
    render: () => (
      <Mid>
        <div style={{ display: "flex", gap: 16 }}>
          <Pill icon={MessageCircle}>прямо</Pill>
          <Pill icon={Laugh} accent={ACCENT} glass>в шутку</Pill>
        </div>
      </Mid>
    ),
  },
  {
    id: "chip",
    group: "own",
    use: "Чипы-фильтры с иконкой по смыслу: выскакивают по очереди, один выбирается (заливка акцентом).",
    source: "v19 → catalog/own/surfaces",
    render: (f) => (
      <Mid>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18 }}>
          {([["Центры", Building2], ["Автономии", Landmark], ["Общества", Users], ["Союзы", Handshake], ["Онлайн", Globe]] as const).map(([c, icon], i) => (
            <Chip key={c} frame={f} at={10 + i * 6} on={i === 2 ? 90 : undefined} accent={ACCENT} icon={icon}>
              {c}
            </Chip>
          ))}
        </div>
      </Mid>
    ),
  },
  {
    id: "bubble",
    group: "own",
    use: "Реплики/комментарии людей слева и справа с тегом.",
    source: "v13 → catalog/own/surfaces",
    render: (f) => (
      <Mid>
        <div style={{ width: 880, display: "flex", flexDirection: "column", gap: 36 }}>
          <Bubble frame={f} at={10} side="l" tag="прямо">
            зачем вам свой язык
          </Bubble>
          <Bubble frame={f} at={50} side="r" tag="в шутку" accent={ACCENT}>
            ну стань уже как все
          </Bubble>
        </div>
      </Mid>
    ),
  },
  {
    id: "ai-bubble",
    group: "own",
    use: "Реплика ИИ-ассистента внизу кадра, слова печатаются.",
    source: "v17 → catalog/own/surfaces",
    render: (f) => <AiBubble frame={f} at={10} until={280} text="Готово это шедевр" y={1100} accent={ACCENT} />,
  },
  {
    id: "sticker",
    group: "own",
    use: "Наклонная плашка-стикер цвета акцента для панчлайна.",
    source: "v17 Badge → catalog/own/surfaces",
    render: (f) => (
      <Mid>
        <Sticker frame={f} at={15} accent={ACCENT}>
          Мировой рекорд
        </Sticker>
      </Mid>
    ),
  },
  {
    id: "stamp",
    group: "own",
    use: "Штамп, который «впечатывается»: вердикт, отказ, «одобрено».",
    source: "v11, v15 → catalog/own/surfaces",
    render: (f) => (
      <Mid>
        <Stamp frame={f} at={20}>
          ОТКАЗАНО
        </Stamp>
      </Mid>
    ),
  },
  {
    id: "stat-tile",
    group: "own",
    use: "Плитка метрики: подпись + большое число.",
    source: "v3 → catalog/own/surfaces",
    render: (f) => (
      <Mid>
        <div style={{ display: "flex", gap: 24 }}>
          <StatTile label="Выручка">${count(f, 10, 70, 0, 4200)}</StatTile>
          <StatTile label="Расходы" tone={K.red}>
            −$900
          </StatTile>
        </div>
      </Mid>
    ),
  },
  {
    id: "meter",
    group: "own",
    use: "Горизонтальная шкала с процентом, краснеет ниже порога.",
    source: "v13 → catalog/own/surfaces",
    render: (f) => (
      <Mid>
        <Meter accent={ACCENT} label="живой язык" value={0.85 - 0.6 * ease.inOut(progress(f, 40, 160))} />
      </Mid>
    ),
  },
  {
    id: "browser",
    group: "own",
    use: "Окно браузера с адресной строкой — показать сайт/страницу.",
    source: "v11 → catalog/own/surfaces",
    render: () => (
      <Mid>
        <Browser url="tatarverse.cc">
          <div style={{ ...HEADING, fontSize: 52 }}>Каталог <b>центров</b></div>
          <div style={{ fontSize: 30, marginTop: 16 }}>410 центров в <span style={{ ...NUMBER, fontSize: 30 }}>53</span> странах</div>
        </Browser>
      </Mid>
    ),
  },
  {
    id: "terminal",
    group: "own",
    use: "Окно терминала (светлое) для команд и логов.",
    source: "v9 → catalog/own/surfaces",
    render: () => (
      <Mid>
        <Terminal>
          <span style={{ color: K.green }}>$</span> npm run build
          <br />
          <span style={{ opacity: 0.5 }}>✓ done in 1.2s</span>
        </Terminal>
      </Mid>
    ),
  },

  /* ───────── own: icons ───────── */
  {
    id: "check-circle",
    group: "own",
    use: "Круглая галочка, которая прорисовывается (чек-листы).",
    source: "v5 → catalog/own/icons",
    render: (f) => (
      <Mid>
        <div style={{ display: "flex", gap: 30 }}>
          {[0, 1, 2].map((i) => (
            <CheckCircle key={i} size={96} t={springAt(f, 20 + i * 20, SPRING.smooth)} />
          ))}
        </div>
      </Mid>
    ),
  },
  {
    id: "verdict",
    group: "own",
    use: "Статус да/нет: зеленая ✓ или красный ✕.",
    source: "v11 → catalog/own/icons",
    render: () => (
      <Mid>
        <div style={{ display: "flex", gap: 30 }}>
          <Verdict ok size={110} />
          <Verdict ok={false} size={110} />
        </div>
      </Mid>
    ),
  },
  {
    id: "db-icon",
    group: "own",
    use: "Иконка базы данных.",
    source: "v11 → catalog/own/icons",
    render: () => (
      <Mid>
        <DbIcon size={220} />
      </Mid>
    ),
  },
  {
    id: "wordmark",
    group: "own",
    use: "Вордмарк сайта «name.tld» с цветной точкой.",
    source: "v18 → catalog/own/icons",
    render: () => (
      <Mid>
        <Wordmark name="tatarlar" tld="kz" size={130} accent={ACCENT} />
      </Mid>
    ),
  },

  /* ───────── own: data & motion ───────── */
  {
    id: "dot-grid",
    group: "own",
    use: "Сетка точек (год = 365 дней), выделенные точки горят: «1 день из 365».",
    source: "v14 Year → catalog/own/fx",
    render: (f) => (
      <Mid>
        <DotGrid frame={f} at={10} lit={(i) => (i === 0 ? 1 : 0)} size={24} on={ACCENT} />
      </Mid>
    ),
  },
  {
    id: "pointer",
    group: "own",
    use: "Курсор мыши: плавно ездит по ключам, клик с рябью.",
    source: "kit/reel → catalog/own/fx",
    render: (f) => (
      <AbsoluteFill>
        <Mid>
          <Card style={{ fontSize: 44, lineHeight: 1 }}>Нажми <b>меня</b></Card>
        </Mid>
        <Pointer
          frame={f}
          keys={[
            { f: 10, x: 820, y: 1400 },
            { f: 80, x: 560, y: 970 },
          ]}
          clicks={[100]}
          show={[8, 280]}
        />
      </AbsoluteFill>
    ),
  },
  {
    id: "punch",
    group: "own",
    use: "Жесткая склейка с коротким наездом камеры (вход в сцену).",
    source: "v17 → catalog/own/fx",
    frames: 60,
    render: () => (
      <Punch>
        <Mid>
          <Big><b>Склейка</b></Big>
        </Mid>
      </Punch>
    ),
  },
  {
    id: "power-off",
    group: "own",
    use: "Выключение телевизора (светлое): картинка схлопывается в линию и точку. Конец ролика/сцены.",
    source: "v17 → catalog/own/fx",
    frames: 120,
    render: () => (
      <PowerOff at={40}>
        <AbsoluteFill>
          <Mid>
            <Big><b>Конец</b></Big>
          </Mid>
        </AbsoluteFill>
      </PowerOff>
    ),
  },
  {
    id: "shake",
    group: "own",
    use: "Тряска от удара (helper shake() из kit/reel) для любого элемента.",
    source: "kit/reel",
    frames: 120,
    render: (f) => (
      <Mid>
        <div style={{ transform: `translateX(${shake(f, 30)}px)` }}>
          <Big><b>Бах</b></Big>
        </div>
      </Mid>
    ),
  },
  {
    id: "web-scale",
    group: "own",
    use: "Обертка для web-UI (shadcn): верстка в нативном размере и масштаб — текст остается четким. Есть также ScaleFill, FrameBox, Skip.",
    source: "v19 Zoom → catalog/own/fx",
    render: () => (
      <WebScale top={700} w={360} s={2.4}>
        <UiCard style={webSurface(2.4)}>
          <CardHeader>
            <CardTitle style={webHeading}>Карточка <b>shadcn</b></CardTitle>
            <CardDescription>в 2.4 раза крупнее</CardDescription>
          </CardHeader>
        </UiCard>
      </WebScale>
    ),
  },
  {
    id: "scale-fill",
    group: "own",
    use: "Масштабировать полноэкранный 16:9-компонент внутри 9:16.",
    source: "v17 Zoom → catalog/own/fx",
    bg: "white",
    render: () => (
      <ScaleFill k={1.42} y={-60}>
        <ChatGpt textScale={2} greeting="Чем помочь" placeholder="Спросите что-нибудь" prompt="сделай Uber для котов" accentColor={ACCENT} />
      </ScaleFill>
    ),
  },

  /* ───────── ad-style graphics (posts.design refs, catalog/own/posts) ───────── */
  {
    id: "glass-title",
    group: "own",
    use: "Огромное слово на белом, цветные матовые стекла с зерном выезжают из углов и размывают буквы под собой: запуск, название, обложка темы.",
    source: "posts.design Ramp Glass → catalog/own/posts",
    frames: 300,
    bg: "none",
    render: (f) => <GlassTitle frame={f} text="Татар" sub="tatarverse.cc" />,
  },
  {
    id: "orbit-ring",
    group: "own",
    use: "Кольцо аватарок вращается вокруг фразы с глубиной резкости (дальние и ближние мягкие): сообщество, друзья, «зови своих».",
    source: "posts.design fomo referrals → catalog/own/posts",
    frames: 360,
    bg: "none",
    render: (f) => (
      <>
        <SkyBg />
        <OrbitRing frame={f} items={RING_PEOPLE} center={<OrbitCaption>зови своих</OrbitCaption>} />
      </>
    ),
  },
  {
    id: "orbit-objects",
    group: "own",
    use: "Лого/слово в центре, вокруг по наклонной орбите плывут предметы (эмодзи или вырезки): темы вокруг идеи, «все, что внутри».",
    source: "posts.design OpenAI GPT-6.2 → catalog/own/posts",
    frames: 360,
    bg: "white",
    render: (f) => <OrbitRing frame={f} kind="object" items={RING_THINGS} tilt={1.3} radius={360} size={190} speed={7} dof={9} center={<Img src={staticFile("tatarverse/logo.svg")} style={{ width: 230 }} />} />,
  },
  {
    id: "deal-sheet",
    group: "own",
    use: "Карточка товара как в приложении: карусель фото с точками, снизу выезжает шторка, цена считается вниз от старой, старая зачеркивается, бейдж скидки и кнопка.",
    source: "posts.design Grok Black Friday → catalog/own/posts",
    frames: 360,
    bg: "none",
    render: (f) => <DealSheet frame={f} slides={["🪗", "🫖", "🥟"].map((e) => <EmojiShot key={e} emoji={e} />)} title="Гармонь тальянка" price={4900} was={9800} cta="В корзину" accent={ACCENT} />,
  },
  {
    id: "old-film",
    group: "own",
    use: "Обертка «кинопленка 1910-х»: сепия, мерцание, дрожание кадра, живое зерно, пыль и царапины, виньетка. Воспоминание, история, «как раньше».",
    source: "posts.design OpenAI 1915 World's Fair → catalog/own/posts",
    frames: 360,
    bg: "none",
    render: (f) => (
      <OldFilm frame={f}>
        <AbsoluteFill style={{ background: "#fff" }} />
        <OrbitRing frame={f} kind="object" items={RING_THINGS} tilt={1.3} radius={360} size={190} speed={7} dof={9} center={<Img src={staticFile("tatarverse/logo.svg")} style={{ width: 230 }} />} />
      </OldFilm>
    ),
  },

  {
    id: "rotary-dial",
    group: "own",
    use: "Компас-шкала под стрелкой с огромным числом: быстрые повороты с настоящим размытием в движении (Smear). Курс, направление, «куда идем», выбор значения.",
    source: "posts.design motion.dev rotational blur → catalog/own/dial",
    frames: 420,
    bg: "white",
    render: (f) => <RotaryDial frame={f} keys={DIAL_KEYS} />,
  },
  {
    id: "smear",
    group: "own",
    use: "Настоящий motion blur для любого элемента: кадр рисуется в несколько моментов внутри затвора и усредняется. Резкие влеты, вращения, свайпы.",
    source: "posts.design motion.dev → catalog/own/dial",
    frames: 240,
    bg: "white",
    render: (f) => (
      <Smear
        frame={f}
        samples={14}
        render={(t) => {
          const x = keyed(t, [{ at: 0, to: -900 }, { at: 20, to: 0 }, { at: 150, to: 1100 }], SPRING.snappy);
          const r = keyed(t, [{ at: 0, to: -180 }, { at: 20, to: 0 }, { at: 90, to: 360 }, { at: 150, to: 540 }], SPRING.snappy);
          return (
            <Mid>
              <div style={{ transform: `translateX(${x}px) rotate(${r}deg)` }}>
                <Sticker frame={999} at={0} accent={ACCENT} size={90}>Вжух</Sticker>
              </div>
            </Mid>
          );
        }}
      />
    ),
  },
  ...CAMERA_ENTRIES,
  {
    id: "ball-swarm",
    group: "own",
    use: "Глянцевые шарики живут вокруг фразы и перестраиваются: россыпь → кольцо → дуга → кучка → змейка → точки; фраза собирается по словам, *слово* = акцент.",
    source: "posts.design daz / OutLaunch → catalog/own/swarm",
    frames: 660,
    bg: "white",
    render: (f) => (
      <>
        <BallSwarm frame={f} keys={SWARM_KEYS} />
        <Phrases frame={f} items={SWARM_PHRASES} />
      </>
    ),
  },
  {
    id: "letter-swarm",
    group: "own",
    use: "Круглое облако букв (свои + случайные, два цвета) медленно вращается и собирается в слово, лишние буквы разлетаются. Язык, алфавит, «из букв — слово».",
    source: "posts.design Krea → catalog/own/swarm",
    frames: 300,
    bg: "white",
    render: (f) => <LetterSwarm frame={f} gather={110} text="Татарча" />,
  },
  {
    id: "halo-type",
    group: "own",
    use: "Бумага с растром и мягкий фиолетовый ореол: строка печатается с кареткой градиентом; «белая» строка — ореол разгорается, рисуется завиток, белый текст.",
    source: "posts.design Krea → catalog/own/halo",
    frames: 330,
    bg: "none",
    render: (f) => <HaloType frame={f} lines={[{ at: 0, text: "Сделано в tatarverse" }, { at: 160, text: "Доступно везде", tone: "white" }]} />,
  },
  {
    id: "word-wall",
    group: "own",
    use: "Стена огромных слов с иконками: ряды едут в разные стороны и обрезаются краем. «Всё сразу»: темы, отделы, люди; hi = слова акцентом.",
    source: "posts.design Ramp Glass → catalog/own/workspace",
    frames: 300,
    bg: "white",
    render: (f) => <WordWall frame={f} words={WALL_WORDS} hi={["Язык"]} accent={ACCENT} />,
  },
  {
    id: "cursor-cards",
    group: "own",
    use: "Карточки файлов вокруг заголовка, к каждой прилетает курсор с цветной плашкой-именем (как в Figma) и таскает ее. Команда, совместная работа, «все в одном месте».",
    source: "posts.design Ramp Glass → catalog/own/workspace",
    frames: 360,
    render: (f) => <CursorCards frame={f} cards={CURSOR_CARDS} headline={<>Вся община<br /><b>в одном месте</b></>} />,
  },
  {
    id: "prompt-bar",
    group: "own",
    use: "Большое поле сообщения: печать, длинный текст уезжает влево за кареткой, кнопка «отправить» темнеет и нажимается, сообщение улетает.",
    source: "posts.design Grok Bot → catalog/own/workspace",
    frames: 360,
    render: (f) => <PromptBar frame={f} text="Найди татарский центр рядом и запиши меня на ближайший вечер" send={270} />,
  },

  /* ───────── shared (already shared files) ───────── */
  {
    id: "tat-avatar",
    group: "shared",
    use: "Аватар-ведущий @the_tatarverse: эмоции по ключам, стойки вправо/влево/центр, произносимые слова-плашки.",
    source: "kit/TatAvatar",
    frames: 450,
    render: (f) => <TatAvatar frame={f} keys={AVATAR_KEYS} words={SPOKEN} stances={STANCES} />,
  },
  {
    id: "tat-duo",
    group: "shared",
    use: "Два ведущих @the_tatarverse в одном ролике (диалог): Ahu слева, Alicja справа, обе всегда в кадре; говорящая крупнее и впереди, ее слова летят к центру, вторая слушает.",
    source: "kit/TatDuo",
    frames: 450,
    render: (f) => (
      <TatDuo
        frame={f}
        turns={DUO_TURNS}
        hosts={[
          { keys: [{ at: 0, e: "explaining" }, { at: 164, e: "listening" }, { at: 300, e: "point-right" }], words: duoWords(0) },
          { keys: [{ at: 0, e: "soft-smile" }, { at: 150, e: "explaining" }, { at: 314, e: "smile-up" }], words: duoWords(1), dir: "girl-young/avatar" },
        ]}
      />
    ),
  },
  {
    id: "dot-orbit-bg",
    group: "shared",
    use: "Фон по умолчанию (paper.design Dot Orbit), 6 вариантов variant 1-6 — чуть отличаются; меняй от ролика к ролику.",
    source: "kit/DotOrbitBg",
    frames: 360,
    bg: "none",
    render: (f) => {
      const n = (Math.min(5, Math.floor(f / 60)) + 1) as DotOrbitVariant;
      return (
        <AbsoluteFill>
          <DotOrbitBg variant={n} />
          <Mid>
            <Pill>
              variant {n} · {DOT_ORBIT_VARIANTS[n].name}
            </Pill>
          </Mid>
        </AbsoluteFill>
      );
    },
  },
  {
    id: "odometer",
    group: "shared",
    use: "Цифры прокручиваются как на счетчике (старое значение → новое).",
    source: "ui/Odometer",
    render: (f) => (
      <Mid>
        <div style={{ ...NUMBER, fontSize: 200, height: 200, lineHeight: "200px", overflow: "hidden" }}>
          <Odometer from="128" to="410" frame={f} start={30} lineHeight={200} />
        </div>
      </Mid>
    ),
  },
  { id: "outro", group: "shared", use: "Концовка @const_proxima (RU/EN), добавляется withOutro().", source: "outro/Outro", frames: 180, bg: "none", render: () => <Outro lang="ru" /> },
  { id: "outro-tatarverse", group: "shared", use: "Концовка @the_tatarverse, добавляется withOutro(..., 'tatarverse').", source: "outro/TatarverseOutro", frames: 180, bg: "none", render: () => <TatarverseOutro /> },
  { id: "cover", group: "shared", use: "Обложка ролика (Still Cover / CoverWide).", source: "cover/Cover", frames: 1, bg: "none", render: () => <Cover title="Заголовок" description="Короткое описание темы" /> },

  /* ───────── tactile-glass-ui ───────── */
  { id: "tactile-glass-word", group: "tactile", tactile: true, use: "Слово из жидкого стекла — акцент в заголовке. На белом почти не видно — нужен цветной/текстурный фон за ним.", source: "tactile-glass-ui (v1, v3, v5, v7)", render: () => <Mid><div style={{ ...HEADING, fontSize: 196, fontWeight: 700 }}><TactileGlassWord {...GLASS}>5.2</TactileGlassWord></div></Mid> },
  { id: "tactile-prompt-input", group: "tactile", tactile: true, use: "Стеклянное поле ввода промпта (печать текста — через value).", source: "tactile-glass-ui (v1, v3, v5, v19)", render: (f) => <Mid><div style={{ transform: "scale(2.2)" }}><TactilePromptInput {...GLASS} value={"сделай Uber для котов".slice(0, Math.max(0, Math.floor((f - 20) / 3)))} placeholder="Спроси о чем угодно" agentLabel="Fable 5.2" modeLabel="Макс. усилие" /></div></Mid> },
  { id: "tactile-switch", group: "tactile", tactile: true, use: "Стеклянный переключатель.", source: "tactile-glass-ui (v1, v7)", render: (f) => <Mid><div style={{ transform: "scale(3)" }}><TactileSwitch {...GLASS} checked={f >= 60} /></div></Mid> },
  { id: "tactile-tabs", group: "tactile", tactile: true, use: "Стеклянные табы.", source: "tactile-glass-ui (v1)", render: (f) => <Mid><div style={{ transform: "scale(2)" }}><TactileTabs {...GLASS} items={["Код", "Ревью", "Извиниться"]} value={f >= 90 ? "Извиниться" : "Код"} /></div></Mid> },
  { id: "tactile-button", group: "tactile", tactile: true, use: "Стеклянная кнопка (shape='circle' для круглой).", source: "tactile-glass-ui (v1, v19)", render: () => <Mid><div style={{ transform: "scale(2)" }}><TactileButton {...GLASS}>Обновиться</TactileButton></div></Mid> },
  { id: "tactile-button-accent", group: "own", tactile: true, use: "Главная CTA: стекло поверх фиолетового градиента (акцент ролика), белый текст + иконка.", source: "catalog/own/glass (tactile-glass-ui)", render: () => <Mid><div style={{ transform: "scale(3)" }}><GlassPlate bg={VIOLET}><Sparkles size={20} strokeWidth={2.4} />Сгенерировать</GlassPlate></div></Mid> },
  { id: "tactile-button-palette", group: "own", tactile: true, use: "Кнопки-плашки в разных цветах: успех, подписка, ссылка, темная.", source: "catalog/own/glass (tactile-glass-ui)", render: () => <Mid gap={70}><div style={{ transform: "scale(2.6)", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}><GlassPlate bg={EMERALD}><Check size={20} strokeWidth={2.8} />Готово</GlassPlate><GlassPlate bg={SUNSET}><Bell size={20} strokeWidth={2.4} />Подписаться</GlassPlate><GlassPlate bg={OCEAN}>Перейти на сайт<ArrowRight size={20} strokeWidth={2.4} /></GlassPlate><GlassPlate bg={SMOKE} glass={{ dispersion: 90, rim: 100 }}>Смотреть дальше</GlassPlate></div></Mid> },
  { id: "tactile-badges", group: "own", tactile: true, use: "Маленькие стеклянные плашки-бейджи (статус, скидка, «новое»).", source: "catalog/own/glass (tactile-glass-ui)", render: () => <Mid><div style={{ transform: "scale(2.2)", display: "flex", gap: 14 }}><GlassPlate bg={SUNSET}><Flame size={18} strokeWidth={2.4} />Хит</GlassPlate><GlassPlate bg={VIOLET}>Новое</GlassPlate><GlassPlate bg={EMERALD}>−50%</GlassPlate></div></Mid> },
  { id: "tactile-icon-buttons", group: "own", tactile: true, use: "Круглые стеклянные кнопки-иконки на цветной подложке (play / лайк / поделиться).", source: "catalog/own/glass (tactile-glass-ui)", render: (f) => { const p = springAt(f, 60, SPRING.bouncy) * (1 - springAt(f, 70, SPRING.snappy)); return <Mid><div style={{ transform: "scale(3)", display: "flex", gap: 22 }}><GlassPlate circle bg={VIOLET}><Play size={22} strokeWidth={2.4} fill="#fff" /></GlassPlate><div style={{ transform: `scale(${1 + p * 0.15})` }}><GlassPlate circle bg={SUNSET}><Heart size={22} strokeWidth={2.4} fill={f >= 64 ? "#fff" : "none"} /></GlassPlate></div><GlassPlate circle bg={OCEAN}><Share2 size={22} strokeWidth={2.4} /></GlassPlate></div></Mid>; } },

  /* ───────── shadcn ───────── */
  { id: "shadcn-card", group: "shadcn", use: "Карточка shadcn (оборачивать в WebScale).", source: "components/ui/card (v19)", render: () => <WebScale top={650} w={360} s={2.4}><UiCard style={webSurface(2.4)}><CardHeader><CardTitle style={webHeading}>Татарский <b>центр</b></CardTitle><CardDescription>Сиэтл, США</CardDescription></CardHeader><CardContent className="flex gap-2"><Badge variant="secondary">Татарский</Badge><Badge variant="secondary">Зарубежный</Badge></CardContent></UiCard></WebScale> },
  { id: "shadcn-button", group: "shadcn", use: "Кнопки shadcn: default / outline / secondary.", source: "components/ui/button (v19)", render: () => <WebScale top={850} w={360} s={2.4}><div className="flex gap-2"><Button style={{ background: ACCENT, fontFamily: PARAGRAPH.fontFamily }}>Написать</Button><Button variant="outline" style={{ ...webSurface(2.4), borderRadius: 10 }}>PDF</Button></div></WebScale> },
  { id: "shadcn-badge", group: "shadcn", use: "Бейджи shadcn.", source: "components/ui/badge (v19)", render: () => <WebScale top={900} w={300} s={3}><div className="flex gap-2"><Badge>Новое</Badge><Badge variant="secondary">Татарский</Badge><Badge variant="outline">Онлайн</Badge></div></WebScale> },

  /* ───────── paper.design ───────── */
  { id: "shader-warp", group: "paper", use: "Анимированный шейдер-градиент на фон.", source: "components/remocn/shader-warp (@paper-design)", bg: "none", render: () => <ShaderWarp /> },
  { id: "shader-warp-cream", group: "paper", use: "Шейдер-градиент в акцентном фиолетовом (фон обложки).", source: "components/remocn/shader-warp-cream (@paper-design)", bg: "none", render: () => <ShaderWarpCream /> },

  /* ───────── remocn ───────── */
  ...(
    [
      ["chat-gpt", "Интерфейс ChatGPT с печатью промпта.", "v17", 300, <ChatGpt textScale={2} greeting="Чем помочь" placeholder="Спросите что-нибудь" prompt="сделай Uber для котов" accentColor={ACCENT} />],
      ["prompt-to-app", "Промпт → сборка → задеплоенное приложение.", "v17", 600, <PromptToApp theme="light" accent={ACCENT} prompt="сделай Uber но для котов" projectName="uber-dlya-kotov" deployUrl="uber-koty.vercel.app" siteName="Котоберь" />],
      ["prompt-restyle", "Сайт перекрашивается по промптам «сделай красивее».", "v17", 400, <PromptRestyle theme="light" background="#FFFFFF" accent={ACCENT} headline="Котобер изменит мир" highlight="изменит мир" instructions={["сделай красивее", "еще красивее", "добавь градиент"]} />],
      ["exploded-view", "Стек слоев разлетается с подписями.", "v17", 400, <ExplodedView portrait backgroundColor="#FFFFFF" layers={4} labels={["Градиент", "ChatGPT", "Еще ChatGPT", "Надежда"]} highlight={3} />],
      ["speedrun-timer", "Таймер спидрана со сплитами.", "v17", 400, <SpeedrunTimer theme="light" stage="#FFFFFF" accent={ACCENT} category="Стартап · Any%" banner="Мировой рекорд" splits={[{ name: "Промпт", time: 20, pb: 60 }, { name: "Градиент", time: 90, pb: 120 }, { name: "Деплой", time: 240, pb: 600 }]} />],
      ["long-vowel", "Растянутая гласная: «Оооочень много».", "v17", 240, <LongVowel word="Очень" letter="О" repeat={6} rest="много" theme="light" background="#FFFFFF" accent={ACCENT} />],
      ["compact-stat", "Большое число со счетчиком: 12 млн.", "v17", 300, <CompactStat value={12000000} decimals={0} suffix=" млн" label="вайб-проектов" theme="light" background="#FFFFFF" accent={ACCENT} />],
      ["crash-zoom", "Подводка → резкий зум на ответ.", "v17", 300, <CrashZoom theme="light" accent={ACCENT} tease="Пользователей" reveal="1" tagline="и это мама" />],
      ["impact-shake", "Слово-удар с тряской.", "v17", 200, <ImpactShake text="ОБЕРТКА" backgroundColor="#FFFFFF" foregroundColor={INK} />],
      ["rank-climb", "Рейтинг: позиция поднимается с 6 на 1.", "v17", 400, <RankClimb portrait theme="light" background="#FFFFFF" accent={ACCENT} brand="Котобер" from={6} to={1} eyebrow="Вайб-проект дня" caption="место в рейтинге" />],
      ["analytics-funnel", "Воронка аналитики.", "v17 Lab", 400, <AnalyticsFunnel theme="light" accent={ACCENT} title="Воронка" />],
      ["shards-to-grid", "Скриншоты осколками собираются в сетку сайта.", "v18", 500, <ShardsToGrid images={["r07", "events", "masters", "wedding", "chats", "culture", "games", "media", "home"].map((n) => staticFile(`v18/img/${n}.jpg`))} title="tatarlar.kz" headline="Все в одном месте" theme="light" accent="#0B5C45" />],
      ["screenshot-tour", "Тур по скриншоту: зум на зоны с подписями.", "v18, v19Wide", 500, <ScreenshotTour src={staticFile("v18/img/events.jpg")} screenshotWidth={1600} screenshotHeight={900} stops={[{ x: 100, y: 100, width: 700, height: 400, label: "Афиша" }, { x: 800, y: 400, width: 700, height: 400, label: "События" }]} framesPerStop={90} pullBack={false} dim={0.5} theme="light" accent="#0B5C45" />],
      ["grid-montage", "Монтаж картинок сеткой в ритм.", "v18", 400, <GridMontage images={["media", "r00", "r02", "r03", "r05", "r06", "r07", "r09", "r12", "r15", "news"].map((n) => staticFile(`v18/img/${n}.jpg`))} beat={14} theme="light" accent="#0B5C45" />],
      ["phone-scroll", "Телефон, в котором скроллится сайт.", "v19, v19Wide", 400, <PhoneScroll src={staticFile("v19/img/home.png")} stops={[620, 1160]} eyebrow="Знакомьтесь" label="tatarverse.cc" labelAccent=".cc" accent={ACCENT} theme="light" />],
      ["number-split", "Итоговое число раскладывается на части.", "v19", 400, <NumberSplit total="410" label="центров" parts={[{ label: "общества", value: 164 }, { label: "автономии", value: 99 }, { label: "центры", value: 95 }, { label: "союзы", value: 37 }, { label: "онлайн", value: 15 }]} accent={ACCENT} ink={INK} theme="light" background="#FFFFFF" />],
      ["crew-of-one", "Один человек — много ролей (роли сменяются).", "v19", 400, <CrewOfOne roles={["По стране", "По городу", "По категории", "Рядом"]} name="ищите" accent={ACCENT} ink={INK} theme="light" background="#FFFFFF" />],
      ["telegram-chat-flow", "Переписка в Telegram: фон-обои, скругленные плашки шапки и ввода.", "v19", 300, <div style={{ width: 1080 / 2.2, height: 1920 / 2.2, transform: "scale(2.2)", transformOrigin: "0 0" }}><TelegramChatFlow contact={{ name: "tatarverse" }} messages={[{ from: "me", text: "instagram.com/tatar_seattle", time: "12:40" }, { from: "them", text: "Спасибо! Обновили карточку", reaction: "🔥", time: "12:41" }]} /></div>],
      ["confetti", "Конфетти: успех, праздник.", "v19, v19Wide", 200, <Confetti colors={[ACCENT, "#9D68F3", "#FF6A13"]} originX={0.5} originY={0.3} particleCount={150} power={9} gravity={0.12} lifetime={120} />],
      ["icon-check", "Анимированная галочка.", "v19", 120, <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><CheckIcon size={240} strokeWidth={3} color={ACCENT} /></AbsoluteFill>],
      ["quadtree-mark", "Логотип собирается из квадродерева + имя.", "v19, v19Wide", 400, <QuadtreeMark logo="M0 0 H84 V18 H51.5 V100 H32.5 V18 H0 Z" name="atarverse" capHeight={0.72} accent={ACCENT} theme="light" background="#FFFFFF" />],
      ["flash-sweep", "Вспышка-шторка: переход между сценами.", "v19", 60, <FlashSweep from={<AbsoluteFill style={{ background: "#fff" }} />} to={<AbsoluteFill style={{ background: ACCENT }} />} />],
      ["parallax-depth", "Параллакс холмов с глубиной.", "v19Wide", 300, <ParallaxDepth />],
      ["search-reveal", "Поисковая строка: печать запроса и раскрытие.", "v19Wide", 300, <SearchReveal text="татарский центр рядом" fontSize={54} color={INK} panelColor={ACCENT} backgroundColor="#FFFFFF" />],
      ["dot-map", "Карта мира из точек с городами и счетчиком.", "v19Wide", 400, <DotMap count={410} label="центров" accent={ACCENT} theme="light" />],
      ["fraction-split", "Дробь из фразы: 3/8 выделяется.", "v19Wide", 300, <FractionSplit line="3/8 карточек ждут помощи" highlight="3/8" keep={3} accentPiece={0} accent={ACCENT} theme="light" />],
      ["tile-wave", "Волна плиток меняет одну фразу на другую.", "v19Wide", 200, <TileWave from="Новый город" to="tatarverse.cc" theme="light" accent={ACCENT} rows={8} delay={14} />],
      ["halftone-cut", "Растровый (halftone) переход между фразами.", "v19Wide", 200, <HalftoneCut from="410 центров" to="Как искать" theme="light" accent={ACCENT} />],
      ["unit-grid", "Цифры и статистика: сетка из N единиц, часть загорается («33 из 100»).", "новый", 360, <UnitGrid total={100} highlighted={33} caption="онлайн" accent={ACCENT} theme="light" />],
      ["contribution-heatmap", "Поддержка во времени: сетка-календарь заполняется — «благодаря вам», вклад сообщества.", "новый", 360, <ScaleFill k={1.12}><ContributionHeatmap value={1240} label="благодаря вам" accent={ACCENT} theme="light" /></ScaleFill>],
      ["achievement-pop", "Достижения: что добавлено / сделано, всплывающие карточки с очками.", "новый", 360, <AchievementPop theme="light" accent={ACCENT} achievements={[{ label: "Добавлено", title: "410 центров", points: 410, icon: "trophy" }, { label: "Сделано", title: "Поиск по карте", points: 120, icon: "bolt" }, { label: "Новое", title: "Английская версия", points: 80, icon: "star" }]} totalLabel="Итого" unit="" logo={false} />],
      ["testimonial-stack", "Комментарии и отзывы: карточки цитат складываются в стопку.", "новый", 480, <TestimonialStack theme="light" accent={ACCENT} title="Что говорят" quotes={[{ text: "Нашла татарский центр в Берлине за минуту", highlight: "за минуту", name: "Айгуль", role: "Берлин", stars: 5 }, { text: "Наконец все общины в одном месте", highlight: "в одном месте", name: "Рустем", role: "Сиэтл", stars: 5 }, { text: "Добавили наш клуб на следующий день", highlight: "на следующий день", name: "Ильдар", role: "Казань", stars: 5 }]} />],
      ["github-sponsors", "Подписчики/поддержка: красное сердце, аватарки, «Спасибо за подписку и поддержку проекта».", "новый", 360, <ScaleFill k={1.22}><GitHubSponsors theme="light" accentColor="#FF3040" thanks="Спасибо вам" caption="за подписку и поддержку проекта" cta="Подписаться" link="instagram.com/the_tatarverse" sponsors={["aigul", "rustem", "ildar", "gulnara", "timur", "dinara", "aidar", "leysan", "kamil", "regina", "marat", "elvira", "azat", "nailya", "ruslan", "liliya", "bulat", "alina"].map((login) => ({ login, avatarUrl: "" }))} /></ScaleFill>],
      ["caret", "Мигающая каретка ввода.", "не использовался в роликах", 120, <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Caret color={INK} /></AbsoluteFill>],
      ["font-cycle", "Слово перебирает шрифты.", "не использовался", 240, <FontCycle theme="light" accent={ACCENT} background="#FFFFFF" />],
      ["tv-power-off", "Выключение ТВ (canvas): в рендере падает, вместо него power-off.", "не использовался", 120, <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 100, fontSize: 44, textAlign: "center" }}>tv-power-off не рендерится (нет canvas capture API) — используй power-off</AbsoluteFill>],
    ] as const
  ).map(([id, use, from, frames, el]): Entry => ({ id, group: "remocn", use, source: `components/remocn/${id} (${from})`, frames, bg: "none", render: () => <Gsh><InterScope>{el}</InterScope></Gsh> })),
  {
    id: "relay-hosts",
    group: "shared",
    use: "Эстафета (RelayReel): ведущие по очереди, каждая входит в кадр в своей манере (motion.host пресета: Ahu из-под края, Камиля растворяется, Чулпан за скан-линией, Alicja из блюра), белая обводка-стикер; в финале все в ряд.",
    source: "kit/relay + presets",
    frames: 4 * RELAY_SEG + 120,
    bg: "white",
    render: (f) => <RelayDemo frame={f} />,
  },
  // Host presets (src/kit/presets): one entry per preset and palette - background, decor and the preset showcase
  ...PRESET_IDS.filter((id) => id !== "default").flatMap((id) =>
    PRESETS[id].palettes.map((pal): Entry => {
      const P = PRESETS[id];
      return {
        id: `preset-${id}-${pal.name}`,
        group: "shared",
        use: `Пресет ${P.name} (${P.role}), палитра ${pal.name}: фон, заголовок, анимация, элементы. Обложки: ${P.covers.join(", ")}.`,
        source: `kit/presets/${id}`,
        frames: 600,
        bg: "none",
        tactile: true,
        render: (frame) => (
          <>
            <P.Bg pal={pal} />
            <P.Showcase frame={frame} pal={pal} />
          </>
        ),
      };
    }),
  ),
];

export const IDS = ENTRIES.map((e) => e.id) as [string, ...string[]];
export const entryById = (id: string) => ENTRIES.find((e) => e.id === id) ?? ENTRIES[0];
