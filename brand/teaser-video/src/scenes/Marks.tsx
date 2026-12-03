import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { C, bf } from "../brand/tokens";
import { cut, logo } from "../components/pieces";
import { CLAMP, Headline, Kicker, Label, LOCK } from "../components/ui";

const TILES = [
  { x: 0, y: 0, w: 600, h: 300, bg: C.white, fg: C.ink, mark: "ati-wordmark-stacked-ink", lw: 330, name: "Wordmark · stacked" },
  { x: 616, y: 0, w: 374, h: 300, bg: C.ink, fg: C.white, mark: "ati-plate-white", lw: 200, name: "ati plate" },
  { x: 0, y: 316, w: 990, h: 230, bg: C.white, fg: C.ink, mark: "ati-wordmark-horizontal-ink", lw: 720, name: "Wordmark · horizontal" },
  { x: 0, y: 562, w: 300, h: 298, bg: C.signal, fg: C.ink, mark: "jl-monogram-ink", lw: 124, name: "jl monogram" },
  { x: 316, y: 562, w: 674, h: 298, bg: C.ink, fg: C.white, mark: "ati-endorsed-by-jon-lamb-white", lw: 540, name: "Endorsed lockup" },
];

// One mark per beat, each on a ground the palette allows.
const FLICKS = [
  { bg: C.ink, mark: "ati-plate-white", w: 600 },
  { bg: C.signal, mark: "ati-plate-ink", w: 600 },
  { bg: C.paper, mark: "jl-monogram-ink", w: 380 },
  { bg: C.deep, mark: "jl-monogram-paper", w: 380 },
  { bg: C.ink, mark: "ati-wordmark-stacked-white", w: 1120 },
  { bg: C.lime, mark: "ati-wordmark-horizontal-ink", w: 1560 },
];

/** 01 Marks: the five marks as a family, then one per beat across the grounds. */
export const Marks: React.FC = () => {
  const frame = useCurrentFrame();
  const flickStart = bf(6);
  const i = Math.min(FLICKS.length - 1, Math.floor(((frame - flickStart) / bf(6)) * FLICKS.length));
  const flick = FLICKS[Math.max(0, i)];
  const flickAt = flickStart + Math.round((Math.max(0, i) * bf(6)) / FLICKS.length);

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <Kicker n="01" at={-8} color={C.ink} style={{ position: "absolute", left: 110, top: 110 }}>
        Marks
      </Kicker>
      <Headline
        at={-6}
        lines={["One cut,", "five marks."]}
        color={C.ink}
        size={124}
        style={{ position: "absolute", left: 110, bottom: 118 }}
      />
      <div style={{ position: "absolute", left: 820, top: 110, width: 990, height: 860 }}>
        {TILES.map((t, k) => {
          const at = -8 + Math.round(k * bf(0.5));
          const p = interpolate(frame, [at, at + 20], [0, 1], { ...CLAMP, easing: LOCK });
          return (
            <div
              key={t.mark}
              style={{
                position: "absolute",
                left: t.x,
                top: t.y,
                width: t.w,
                height: t.h,
                background: t.bg,
                clipPath: cut(26),
                opacity: frame < at ? 0 : 1,
                translate: `0 ${(1 - p) * 60}px`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Label at={at + 6} size={18} color={t.fg} style={{ position: "absolute", left: 30, top: 22, opacity: 0.6 }}>
                {t.name}
              </Label>
              <Img src={logo(t.mark)} style={{ width: t.lw, scale: interpolate(p, [0, 1], [0.9, 1]) }} />
            </div>
          );
        })}
      </div>

      {frame >= flickStart ? (
        <AbsoluteFill style={{ backgroundColor: flick.bg, alignItems: "center", justifyContent: "center" }}>
          <Img
            src={logo(flick.mark)}
            style={{
              width: flick.w,
              scale: interpolate(frame, [flickAt, flickAt + 9], [1.12, 1], { ...CLAMP, easing: LOCK }),
            }}
          />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
