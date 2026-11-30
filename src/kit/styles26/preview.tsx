import React from "react";
import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { Ahu26, AHU26_FRAMES, Alicja26, ALICJA26_FRAMES, Aysylu26, AYSYLU26_FRAMES, Chulpan26, CHULPAN26_FRAMES, Kamilya26, KAMILYA26_FRAMES } from ".";

// Light render entry for the style-2026 drafts only (stills / sheets without bundling the whole catalog and its fonts):
//   bun scripts/stills.mjs S26-ahu out/style26/ahu 60 120 --entry=src/kit/styles26/preview.tsx
// Studio is not affected (it keeps only the Playground, where the same demos are style26-*).
const demos = { ahu: [Ahu26, AHU26_FRAMES], alicja: [Alicja26, ALICJA26_FRAMES], kamilya: [Kamilya26, KAMILYA26_FRAMES], aysylu: [Aysylu26, AYSYLU26_FRAMES], chulpan: [Chulpan26, CHULPAN26_FRAMES] } as const;

const Frame: React.FC<{ C: React.FC<{ frame: number }> }> = ({ C }) => <C frame={useCurrentFrame()} />;

const Styles26Root: React.FC = () => (
  <>
    {Object.entries(demos).map(([host, [C, frames]]) => (
      <Composition key={host} id={`S26-${host}`} component={() => <Frame C={C} />} width={1080} height={1920} fps={60} durationInFrames={frames} />
    ))}
  </>
);

registerRoot(Styles26Root);
