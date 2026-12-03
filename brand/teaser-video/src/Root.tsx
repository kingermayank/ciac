import React from "react";
import { Composition, Folder } from "remotion";
import "./brand/fonts";
import { FPS, H, TOTAL_FRAMES, W } from "./brand/tokens";
import { Close } from "./scenes/Close";
import { CLOSE_FRAMES, SCENES, Teaser, sceneFrames } from "./Teaser";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Teaser" component={Teaser} width={W} height={H} fps={FPS} durationInFrames={TOTAL_FRAMES} />
      <Folder name="Scenes">
        {SCENES.map((s) => (
          <Composition key={s.id} id={s.id} component={s.component} width={W} height={H} fps={FPS} durationInFrames={sceneFrames(s)} />
        ))}
        <Composition id="Close" component={Close} width={W} height={H} fps={FPS} durationInFrames={CLOSE_FRAMES} />
      </Folder>
    </>
  );
};
