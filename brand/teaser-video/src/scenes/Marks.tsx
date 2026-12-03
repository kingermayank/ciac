import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame } from "remotion";
import { markHeight } from "../brand/scan";
import { C, F, FPS, H, W, bf } from "../brand/tokens";
import { logo } from "../components/pieces";
import { SignalScan } from "../components/SignalScan";
import { CLAMP, Label, LOCK, Rise, SWEEP } from "../components/ui";

// One mark per beat, each on a ground the palette allows.
const FLICKS = [
  { bg: C.paper, mark: "jl-monogram-ink", w: 380 },
  { bg: C.signal, mark: "ati-plate-ink", w: 600 },
  { bg: C.ink, mark: "ati-endorsed-by-jon-lamb-white", w: 1620 },
  { bg: C.lime, mark: "ati-wordmark-horizontal-ink", w: 1560 },
];

/** The person and the publication, drawn as one family. */
export const Marks: React.FC = () => {
  const frame = useCurrentFrame();
  const flickStart = bf(4);
  const jlW = 300;
  const atiW = 620;
  const gap = 260;
  const x0 = (W - (jlW + gap + atiW)) / 2;
  const cy = 360;
  const jlA = interpolate(frame, [-4, 22], [0.3, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const atiA = interpolate(frame, [bf(1) - 6, bf(1) + 22], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const i = Math.min(FLICKS.length - 1, Math.max(0, Math.floor((frame - flickStart) / bf(1))));
  const flick = FLICKS[i];
  const flickAt = flickStart + bf(i);

  if (frame >= flickStart) {
    return (
      <AbsoluteFill style={{ backgroundColor: flick.bg, alignItems: "center", justifyContent: "center" }}>
        <Img
          src={logo(flick.mark)}
          style={{ width: flick.w, scale: interpolate(frame, [flickAt, flickAt + 9], [1.12, 1], { ...CLAMP, easing: LOCK }) }}
        />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <SignalScan
        width={W}
        height={H}
        t={34 + (frame / FPS) * 2}
        places={[
          { mark: "jl", w: jlW, x: x0, y: cy - markHeight("jl", jlW) / 2, a: jlA },
          { mark: "ati", w: atiW, x: x0 + jlW + gap, y: cy - markHeight("ati", atiW) / 2, a: atiA },
        ]}
        heat={0.6}
        cell={6.5}
        band={1}
        bandX={interpolate(frame, [0, flickStart], [-0.3, 1.3], { ...CLAMP, easing: SWEEP })}
        glow={0.6}
        glowAt={[0.5, 0.36]}
        style={{ position: "absolute", inset: 0 }}
      />
      <Label at={8} size={22} style={{ position: "absolute", left: x0 + jlW / 2 - 200, width: 400, top: 590, textAlign: "center" }}>
        Jon Lamb · the person
      </Label>
      <Label
        at={bf(1) + 6}
        size={22}
        style={{ position: "absolute", left: x0 + jlW + gap + atiW / 2 - 300, width: 600, top: 590, textAlign: "center" }}
      >
        AutoTech Insights · the publication
      </Label>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 760,
          textAlign: "center",
          fontFamily: F.sans,
          fontSize: 124,
          letterSpacing: "-0.045em",
          lineHeight: 1,
          color: C.white,
          fontVariationSettings: '"opsz" 32',
        }}
      >
        <Rise at={bf(1.5)}>Two names. One brand.</Rise>
      </div>
    </AbsoluteFill>
  );
};
