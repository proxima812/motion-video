import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import type { Emotion } from "../TatAvatar";
import type { QuadHost } from "../quadFit";
import { SPRING } from "../../stage/motion";
import { makeTitle } from "./shared";
import type { Palette } from "./types";

const poses = [
  "neutral", "pensive", "dreamy", "displeased", "surprised", "waving",
  "inspired", "explaining", "delighted", "skeptical", "thinking", "soft-smile",
  "laughing", "puzzled", "disappointed", "smile-up", "point-up", "point-down",
  "present-left", "point-right", "shrug", "hand-on-heart", "stop", "shush",
  "clapping", "thumbs-up", "arms-crossed", "facepalm", "heart-hands", "victory",
  "listening", "wink", "embarrassed", "anxious", "scared", "relieved",
  "proud", "touched", "annoyed", "air-kiss", "holding-laugh", "fake-cry",
  "eye-roll", "puffed-cheeks", "whisper", "yawn", "disgust", "curious",
  "bored", "determined", "suspicious", "grateful", "hurt", "impatient",
  "flustered", "heart-eyes", "envious", "panicked", "sleepy", "gloating",
] as const satisfies readonly Emotion[];

export const anime90Sprite = (host: QuadHost, emotion: Emotion) => {
  const index = poses.findIndex((pose) => pose === emotion);
  const number = String(Math.max(0, index)).padStart(2, "0");
  return staticFile(`anime90/${host}/${number}.png`);
};

const palettes: Record<QuadHost, Pick<Palette, "main" | "vivid" | "glow" | "pale">> = {
  ahu: { main: "#1f483b", vivid: "#d2ad55", glow: "#90be9e", pale: "#eaf4d9" },
  alicja: { main: "#6e352c", vivid: "#f19664", glow: "#efb07c", pale: "#fff0cc" },
  alsu: { main: "#283759", vivid: "#e8759a", glow: "#a8bde8", pale: "#e1eaff" },
  kamilya: { main: "#63263c", vivid: "#eb8b9c", glow: "#e5a5ae", pale: "#f9e0d9" },
};

export const anime90Palette = (host: QuadHost): Palette => ({
  name: "anime90",
  ...palettes[host],
  plate: "#fff9ea",
  gray: "#ede3d7",
  muted: "#685b62",
});

const Title = makeTitle(SPRING.bouncy, 4, (t, i, key, pal) => {
  const step = Math.floor(Math.min(t, 1) * 5) / 5;
  return {
    opacity: step > 0 ? 1 : 0,
    transform: `translateY(${(1 - step) * 40}px) rotate(${key ? (i % 2 ? 3 : -3) : 0}deg)`,
    fontWeight: 900,
    color: key ? pal.vivid : "#fff9ea",
    WebkitTextStroke: `5px ${pal.main}`,
    paintOrder: "stroke fill",
    textShadow: `5px 7px 0 ${pal.main}`,
  };
});

const Bg: React.FC<{ pal: Palette }> = ({ pal }) => (
  <AbsoluteFill style={{
    backgroundColor: pal.pale,
    backgroundImage: `repeating-conic-gradient(from -6deg at 50% 60%, transparent 0deg 11deg, ${pal.glow}66 12deg 13deg, transparent 14deg 20deg), radial-gradient(ellipse at 50% 58%, #fff9ea, ${pal.pale} 62%, ${pal.glow})`,
  }}>
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(${pal.main}24 1px, transparent 1.5px)`, backgroundSize: "7px 7px" }} />
  </AbsoluteFill>
);

export const ANIME90 = { Title, Bg };
