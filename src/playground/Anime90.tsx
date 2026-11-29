import React from "react";
import { Sequence } from "remotion";
import { ANIME90, anime90Palette } from "../kit/presets/anime90";
import { SoloReel, type SoloCfg } from "../kit/talk";

const hostFrames = 120;

const demos = [
  { host: "ahu", title: "Есть один *нюанс*", reaction: "skeptical" },
  { host: "alicja", title: "А потом я *поняла*", reaction: "surprised" },
  { host: "alsu", title: "Ой, это *любовь*", reaction: "heart-eyes" },
  { host: "kamilya", title: "Вот в чём *секрет*", reaction: "whisper" },
] as const;

export const ANIME90_FRAMES = demos.length * hostFrames;

export const Anime90: React.FC = () => (
  <>
    {demos.map(({ host, title, reaction }, index) => {
      const pal = anime90Palette(host);
      const cfg: SoloCfg = {
        host,
        look: "anime90",
        T: pal,
        bg: 1,
        end: hostFrames,
        music: "",
        lines: [],
        sfx: [],
        keys: [{ at: 0, e: "neutral" }, { at: 48, e: reaction }, { at: 90, e: "soft-smile" }],
        scenes: [
          [[0, hostFrames], ({ frame }) => <ANIME90.Title text={title} frame={frame} at={6} top={600} size={118} pal={pal} />],
        ],
      };
      return (
        <Sequence key={host} name={host} from={index * hostFrames} durationInFrames={hostFrames}>
          <SoloReel cfg={cfg} />
        </Sequence>
      );
    })}
  </>
);
