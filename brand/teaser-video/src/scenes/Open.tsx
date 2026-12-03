import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { C, bf } from "../brand/tokens";
import { cut, logo, piece } from "../components/pieces";
import { ScreenPhoto } from "../components/ScreenPhoto";
import { CLAMP, Headline, Label, LOCK } from "../components/ui";

// Coarse to fine: the portrait comes into focus one step per beat.
const CELLS = [70, 44, 28, 18, 12, 8, 5.6, 4.2];

/** Open: the person first. Jon, what he is, and the publication he runs. */
export const Open: React.FC = () => {
  const frame = useCurrentFrame();
  const step = Math.min(CELLS.length - 1, Math.max(0, Math.floor(frame / bf(1))));
  const pubAt = bf(12);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <div
        style={{
          position: "absolute",
          left: 1010,
          top: 90,
          width: 800,
          height: 900,
          clipPath: cut(44),
          opacity: interpolate(frame, [0, 26], [0, 1], CLAMP),
          scale: interpolate(frame, [0, bf(16)], [1.06, 1], { ...CLAMP, easing: LOCK }),
        }}
      >
        <ScreenPhoto src={piece("jon/jon-lamb-portrait.jpg")} width={800} height={900} cell={CELLS[step]} vig={0.7} fy={0.3} />
      </div>

      <Label at={16} style={{ position: "absolute", left: 114, top: 232 }}>
        Founder · Operator · Investor
      </Label>
      <Headline at={22} lines={["Jon Lamb"]} size={212} style={{ position: "absolute", left: 104, top: 282 }} />
      <Headline
        at={bf(7)}
        stagger={5}
        lines={["25 years where automotive", "meets fintech, insurtech", "and connected vehicles."]}
        size={58}
        color="rgba(255,255,255,.8)"
        style={{ position: "absolute", left: 114, top: 540, lineHeight: 1.12, letterSpacing: "-0.03em" }}
      />

      <div style={{ position: "absolute", left: 114, bottom: 110 }}>
        <Label at={pubAt} size={20} color="rgba(255,255,255,.6)">
          Founder of
        </Label>
        <Img
          src={logo("ati-wordmark-horizontal-white")}
          style={{
            display: "block",
            width: 470,
            marginTop: 20,
            opacity: interpolate(frame, [pubAt + 4, pubAt + 18], [0, 1], CLAMP),
            translate: `0 ${(1 - interpolate(frame, [pubAt + 4, pubAt + 24], [0, 1], { ...CLAMP, easing: LOCK })) * 18}px`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
