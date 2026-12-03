import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { markHeight } from "../brand/scan";
import { C, FPS, H, W } from "../brand/tokens";
import { SignalScan } from "../components/SignalScan";
import { CLAMP, Headline, Label, SWEEP } from "../components/ui";

/** Cold open: the ati mark comes up out of the noise like a thermal read. */
export const Open: React.FC = () => {
  const frame = useCurrentFrame();
  const markW = 900;
  const markH = markHeight("ati", markW);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <SignalScan
        width={W}
        height={H}
        t={4 + (frame / FPS) * 1.8}
        places={[
          {
            mark: "ati",
            w: markW,
            x: W - markW - 150,
            y: (H - markH) / 2 - 70,
            a: interpolate(frame, [20, 130], [0, 1], { ...CLAMP, easing: Easing.inOut(Easing.cubic) }),
          },
        ]}
        heat={interpolate(frame, [0, 120], [0.15, 0.6], CLAMP)}
        grain={0.06}
        cell={6.5}
        band={1}
        bandX={interpolate(frame, [24, 190], [-0.35, 1.35], { ...CLAMP, easing: SWEEP })}
        glow={interpolate(frame, [130, 170, 230, 244], [0, 0.9, 0.9, 0.4], CLAMP)}
        glowAt={[
          interpolate(frame, [130, 244], [0.52, 0.86], { ...CLAMP, easing: SWEEP }),
          interpolate(frame, [130, 244], [0.62, 0.36], { ...CLAMP, easing: SWEEP }),
        ]}
        style={{
          position: "absolute",
          inset: 0,
          opacity: interpolate(frame, [0, 26], [0, 1], CLAMP),
          scale: interpolate(frame, [0, 244], [1.06, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) }),
        }}
      />
      <div style={{ position: "absolute", left: 110, bottom: 128 }}>
        <Label at={96} style={{ marginBottom: 30 }}>
          Thermal Signal · Brand system 2026
        </Label>
        <Headline at={108} lines={["A signal read", "through the noise."]} size={132} />
      </div>
    </AbsoluteFill>
  );
};
