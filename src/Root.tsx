import React from "react";
import { Composition } from "remotion";
import { Playground, playgroundMetadata, playgroundSchema } from "./playground/Playground";

// Studio shows only the Playground (user's request, 2026-11-30): pick a component / style demo in the props panel (name).
// Old reels, covers and labs are registered in src/RootArchive.tsx (not imported): copy a reel's lines back here to open it.
// A new reel (/new-v) is registered here next to the Playground while it is being made.
export const Root: React.FC = () => (
  <>
    <Composition id="Playground" component={Playground} schema={playgroundSchema} calculateMetadata={playgroundMetadata} width={1080} height={1920} fps={60} durationInFrames={300} defaultProps={{
      name: "style26-aysylu-runway" as const,
      safeZone: true,
      title: true,
    }} />
  </>
);
