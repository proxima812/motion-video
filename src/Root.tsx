import React from "react";
import { Composition, Still } from "remotion";
import { outroTotal, withOutro } from "./outro/Outro";
import { Video80, F as F80 } from "./v80/Video80";
import { Cover80 } from "./v80/Cover80";
import { Video81, F as F81 } from "./v81/Video81";
import { Cover81 } from "./v81/Cover81";
import { Video82, F as F82 } from "./v82/Video82";
import { Video83, F as F83 } from "./v83/Video83";
import { Playground, playgroundMetadata, playgroundSchema } from "./playground/Playground";

// Studio shows only the Playground (user's request, 2026-11-30): pick a component / style demo in the props panel (name).
// Old reels, covers and labs are registered in src/RootArchive.tsx (not imported): copy a reel's lines back here to open it.
// A new reel (/new-v) is registered here next to the Playground while it is being made.
const V80 = withOutro(Video80, F80.duration, "ru", "tatarverse");
const V81 = withOutro(Video81, F81.duration, "ru", "tatarverse");

export const Root: React.FC = () => (
  <>
    {/* V80 «Кто такие татары» - relay in the style-2026 looks (being remade) */}
    <Composition id="V80" component={V80} width={1080} height={1920} fps={60} durationInFrames={outroTotal(F80.duration)} />
    <Still id="Cover80" component={Cover80} width={1080} height={1920} />
    {/* V81 «Кто такие башкиры» - relay of the five hosts in the style-2026 looks (being remade) */}
    <Composition id="V81" component={V81} width={1080} height={1920} fps={60} durationInFrames={outroTotal(F81.duration)} />
    <Still id="Cover81" component={Cover81} width={1080} height={1920} />
    {/* V82 - test reel: all cam-* moves + own components in the reui look, < 10 s, no voice / Outro */}
    <Composition id="V82" component={Video82} width={1080} height={1920} fps={60} durationInFrames={F82.duration} />
    {/* V83 «tatarverse собирается» - the site UI builds itself in the reui look, camera + SFX, no voice */}
    <Composition id="V83" component={Video83} width={1080} height={1920} fps={60} durationInFrames={F83.duration} />
    <Composition id="Playground" component={Playground} schema={playgroundSchema} calculateMetadata={playgroundMetadata} width={1080} height={1920} fps={60} durationInFrames={300} defaultProps={{
      name: "cam-pedestal" as const,
      safeZone: true,
      title: true,
    }} />
  </>
);
