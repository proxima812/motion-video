import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { SPRING, springAt } from "../stage/motion";
import { fontFamily } from "../ui/theme";

// End card for reels about the Idel center (Almaty Tatar center), 60 fps, 3 s, white:
// the Idel apple logo (public/idel/logo.svg) pops in, the Instagram handle rises under it.
const FADE = 12; // = OVERLAP in Outro.tsx
const HANDLE = "idel_almaty_tatarskyi_centre";

export const IdelOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const logo = springAt(frame, 0, SPRING.bouncy);
  const handle = springAt(frame, 12, SPRING.smooth);
  const breathe = 1 + Math.sin(Math.max(0, frame - 30) / 22) * 0.015;
  return (
    <AbsoluteFill style={{ background: "#fff", fontFamily, WebkitFontSmoothing: "antialiased", opacity: Math.min(1, frame / FADE) }}>
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Img src={staticFile("idel/logo.svg")} style={{ width: 380, opacity: Math.min(1, logo * 2), transform: `scale(${(0.6 + 0.4 * logo) * breathe}) rotate(${(1 - logo) * -30}deg)` }} />
        <div style={{ marginTop: 70, fontSize: 52, fontWeight: 700, letterSpacing: "-0.03em", color: "#2e2e2f", whiteSpace: "nowrap", opacity: Math.min(1, handle * 1.5), transform: `translateY(${(1 - handle) * 40}px)`, filter: handle < 0.98 ? `blur(${(1 - handle) * 10}px)` : undefined }}>
          <span style={{ fontWeight: 400 }}>@</span>{HANDLE}
        </div>
      </div>
      <Sequence from={0} layout="none"><Audio src={staticFile("sfx/06_Ripple_Textures_II.wav")} volume={0.22} /></Sequence>
      <Sequence from={4} layout="none"><Audio src={staticFile("sfx2/pop.mp3")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};
