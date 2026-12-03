import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { markHeight, Place } from "../brand/scan";
import { C, FPS, H, W, bf } from "../brand/tokens";
import { cut, piece } from "../components/pieces";
import { ScreenPhoto } from "../components/ScreenPhoto";
import { SignalScan } from "../components/SignalScan";
import { CLAMP, Headline, Kicker, Label, LOCK, SWEEP } from "../components/ui";

// Coarse to fine: the portrait resolves through the screen in steps, one per half beat.
const CELLS = [70, 44, 28, 18, 12, 8, 5.6, 4.2];

/** 04 Signal scan, then 05 Photography. */
export const Texture: React.FC = () => {
  const frame = useCurrentFrame();
  const half = bf(8);
  const fade = (a: number, b: number) =>
    interpolate(frame, [a, a + 14, b - 10, b], [0, 1, 1, 0], { ...CLAMP, easing: SWEEP });

  // Three reads on one stage: the monogram, a run of bars, then chevrons on the light ramp.
  const light = frame >= bf(6);
  const jlW = 620;
  const places: Place[] = [];
  if (frame < bf(3) + 6) {
    places.push({ mark: "jl", w: jlW, x: W - jlW - 250, y: (H - markHeight("jl", jlW)) / 2 - 20, a: fade(-14, bf(3) + 6) });
  }
  if (frame >= bf(3) - 4 && frame < bf(6)) {
    for (let k = 0; k < 7; k++) {
      places.push({ mark: "bar", w: 58, x: 1010 + k * 104, y: 250, a: fade(bf(3) - 4 + k * 2, bf(6) + 10) * (1 - k * 0.09) });
    }
  }
  if (light) {
    [0.34, 0.5, 0.7].forEach((s, k) => {
      const w = 600 * s;
      places.push({ mark: "chev", w, x: 930 + k * 250, y: (H - markHeight("chev", w)) / 2, a: fade(bf(6) - 14 + k * 3, half + 30) });
    });
  }
  const photoAt = half;
  const step = Math.min(CELLS.length - 1, Math.max(0, Math.floor((frame - photoAt) / bf(0.5))));

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {frame < half ? (
        <>
          <SignalScan
            width={W}
            height={H}
            t={20 + (frame / FPS) * 2.2}
            mode={light ? 1 : 0}
            places={places}
            heat={0.6}
            cell={6.5}
            band={1}
            bandX={interpolate(frame % bf(3), [0, bf(3)], [-0.3, 1.3])}
            glow={0.8}
            glowAt={[
              interpolate(frame, [0, half], [0.55, 0.9], { ...CLAMP, easing: SWEEP }),
              interpolate(frame, [0, half], [0.3, 0.7], { ...CLAMP, easing: SWEEP }),
            ]}
            style={{ position: "absolute", inset: 0 }}
          />
          <Kicker n="04" at={2} color={light ? C.ink : C.lime} style={{ position: "absolute", left: 110, top: 110 }}>
            Signal scan
          </Kicker>
          <Headline
            at={4}
            lines={["Heat, read", "by a sensor."]}
            size={124}
            color={light ? C.ink : C.white}
            style={{ position: "absolute", left: 110, bottom: 118 }}
          />
        </>
      ) : (
        <>
          <Kicker n="05" at={half + 2} style={{ position: "absolute", left: 110, top: 110 }}>
            Photography
          </Kicker>
          <div
            style={{
              position: "absolute",
              left: 110,
              top: 250,
              width: 250,
              height: 250,
              clipPath: cut(22),
              opacity: interpolate(frame, [half, half + 8], [0, 1], CLAMP),
            }}
          >
            <Img src={piece("jon/jon-lamb-portrait.jpg")} style={{ width: 250, height: 250, objectFit: "cover" }} />
          </div>
          <Label at={half + 6} size={20} color="rgba(255,255,255,.6)" style={{ position: "absolute", left: 384, top: 256 }}>
            S0 · Source
          </Label>
          <Headline
            at={half + bf(1)}
            lines={["Screened,", "not scanned."]}
            size={124}
            style={{ position: "absolute", left: 110, bottom: 118 }}
          />
          <div
            style={{
              position: "absolute",
              left: 1010,
              top: 90,
              width: 800,
              height: 900,
              clipPath: cut(44),
              scale: interpolate(frame, [half, half + 16], [1.05, 1], { ...CLAMP, easing: LOCK }),
            }}
          >
            <ScreenPhoto src={piece("jon/jon-lamb-portrait.jpg")} width={800} height={900} cell={CELLS[step]} vig={0.7} fy={0.3} />
          </div>
          <Label at={half + bf(4)} size={20} style={{ position: "absolute", left: 1060, top: 930 }}>
            Jon Lamb · 45° screen, neutral on ink
          </Label>
        </>
      )}
    </AbsoluteFill>
  );
};
