import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F, H, W, bf } from "../brand/tokens";
import { CLAMP, Headline, Kicker, LOCK, SWEEP } from "../components/ui";

// Six colours as equal swatches, then resized to the on-ink usage ratio from the guidelines.
const SWATCHES = [
  { name: "Ink", hex: "#0B0D10", bg: C.ink, fg: C.white, share: 70 },
  { name: "Paper", hex: "#F3F3F0", bg: C.paper, fg: C.ink, share: 0 },
  { name: "White", hex: "#FFFFFF", bg: C.white, fg: C.ink, share: 0 },
  { name: "Deep Signal", hex: "#0E3B26", bg: C.deep, fg: C.white, share: 15 },
  { name: "Signal", hex: "#1F9D55", bg: C.signal, fg: C.ink, share: 10 },
  { name: "Pale Lime", hex: "#E6F4C7", bg: C.lime, fg: C.ink, share: 5 },
];

/** 02 Colour */
export const Colour: React.FC = () => {
  const frame = useCurrentFrame();
  const ratioAt = bf(3.5);
  const r = interpolate(frame, [ratioAt, ratioAt + 26], [0, 1], { ...CLAMP, easing: SWEEP });
  let x = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {SWATCHES.map((s, k) => {
        const w = (W / 6) * (1 - r) + ((W * s.share) / 100) * r;
        const left = x;
        x += w;
        const at = k * 3 - 9;
        const up = interpolate(frame, [at, at + 18], [0, 1], { ...CLAMP, easing: LOCK });
        const named = interpolate(w, [200, 280], [0, 1], CLAMP) * interpolate(frame, [at + 8, at + 18], [0, 1], CLAMP);
        return (
          <div
            key={s.name}
            style={{
              position: "absolute",
              left,
              top: H * (1 - up),
              width: w + 1,
              height: H,
              background: s.bg,
              color: s.fg,
              overflow: "hidden",
            }}
          >
            <div style={{ position: "absolute", left: k === 0 ? 40 + 70 * r : 40, bottom: 104, opacity: named, whiteSpace: "nowrap" }}>
              <div style={{ fontFamily: F.sans, fontSize: 46, letterSpacing: "-0.035em", lineHeight: 1.1 }}>{s.name}</div>
              <div style={{ fontFamily: F.mono, fontSize: 24, letterSpacing: "0.08em", marginTop: 12, opacity: 0.72 }}>
                {s.hex}
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: s.share > 5 ? 40 : 22,
                top: 104,
                fontFamily: F.mono,
                fontSize: 24,
                letterSpacing: "0.08em",
                opacity: s.share === 0 || s.name === "Ink" ? 0 : r,
              }}
            >
              {s.share}%
            </div>
          </div>
        );
      })}
      <Kicker n="02" at={ratioAt + 8} style={{ position: "absolute", left: 110, top: 110 }}>
        Colour
      </Kicker>
      <Headline
        at={ratioAt + 10}
        lines={["Ink, paper", "and one green."]}
        size={124}
        style={{ position: "absolute", left: 110, top: 360 }}
      />
    </AbsoluteFill>
  );
};
