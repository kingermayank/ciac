import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { C, CUTS, TOTAL_FRAMES, bf } from "./brand/tokens";
import { Close } from "./scenes/Close";
import { Covers } from "./scenes/Covers";
import { LinkedIn } from "./scenes/LinkedIn";
import { Marks } from "./scenes/Marks";
import { Open } from "./scenes/Open";
import { Sites } from "./scenes/Sites";
import { Substack } from "./scenes/Substack";
import { Topics } from "./scenes/Topics";
import { Work } from "./scenes/Work";

// Every scene starts on a beat of the track. Cuts are hard: the music does the joining.
export const SCENES = [
  { id: "Open", component: Open, from: CUTS.open, to: CUTS.topics },
  { id: "Topics", component: Topics, from: CUTS.topics, to: CUTS.marks },
  { id: "Marks", component: Marks, from: CUTS.marks, to: CUTS.substack },
  { id: "Substack", component: Substack, from: CUTS.substack, to: CUTS.covers },
  { id: "Covers", component: Covers, from: CUTS.covers, to: CUTS.linkedin },
  { id: "LinkedIn", component: LinkedIn, from: CUTS.linkedin, to: CUTS.work },
  { id: "Work", component: Work, from: CUTS.work, to: CUTS.sites },
  { id: "Sites", component: Sites, from: CUTS.sites, to: CUTS.close },
] as const;

export const sceneFrames = (s: { from: number; to: number }) => bf(s.to) - bf(s.from);
export const CLOSE_FRAMES = TOTAL_FRAMES - bf(CUTS.close);

export const Teaser: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    {SCENES.map((s) => (
      <Sequence key={s.id} name={s.id} from={bf(s.from)} durationInFrames={sceneFrames(s)}>
        <s.component />
      </Sequence>
    ))}
    <Sequence name="Close" from={bf(CUTS.close)} durationInFrames={CLOSE_FRAMES}>
      <Close />
    </Sequence>
    <Audio src={staticFile("audio/teaser-music.mp3")} />
  </AbsoluteFill>
);
