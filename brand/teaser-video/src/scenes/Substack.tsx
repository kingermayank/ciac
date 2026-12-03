import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, F, bf } from "../brand/tokens";
import shots from "../substack.json";
import { Browser } from "../components/Browser";
import { CLAMP, Kicker, LOCK, SWEEP } from "../components/ui";

const BW = 1500;
const BH = 790;

/** A full-page capture of the live Substack, scrolled to `y` (page pixels). */
const Shot: React.FC<{ page: keyof typeof shots; state: "before" | "after"; y: number; style?: React.CSSProperties }> = ({
  page,
  state,
  y,
  style,
}) => {
  const s = shots[page];
  const k = BW / s.width;
  const top = Math.max(0, Math.min(s.height - BH / k, y));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: C.white, ...style }}>
      <Img
        src={staticFile(`substack/${page}-${state}.jpg`)}
        style={{ position: "absolute", left: 0, top: -top * k, width: BW, height: s.height * k }}
      />
    </div>
  );
};

const Toggle: React.FC<{ next: number }> = ({ next }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 1000,
      display: "flex",
      justifyContent: "center",
      gap: 10,
      fontFamily: F.mono,
      fontSize: 22,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
    }}
  >
    {["Today", "With the new brand"].map((name, k) => {
      const on = k === 0 ? 1 - next : next;
      return (
        <div
          key={name}
          style={{
            padding: "12px 26px",
            color: on > 0.5 ? C.ink : "rgba(255,255,255,.5)",
            background: on > 0.5 ? (k === 0 ? C.paper : C.lime) : "rgba(255,255,255,.07)",
          }}
        >
          {name}
        </div>
      );
    })}
  </div>
);

/** AutoTech Insights on Substack: the live page as it is today, then with the new covers. */
export const Substack: React.FC = () => {
  const frame = useCurrentFrame();
  const archiveAt = bf(12);
  const enter = interpolate(frame, [-6, 18], [0, 1], { ...CLAMP, easing: LOCK });

  // 0 = today, 1 = new. Over to new, back once on the post list, then over again.
  const wipe = interpolate(
    frame,
    [bf(3), bf(4.5), bf(8.5), bf(9.5), bf(10.5), bf(11.5)],
    [0, 1, 1, 0, 0, 1],
    { ...CLAMP, easing: SWEEP },
  );
  const homeY = interpolate(frame, [bf(6), bf(7.5)], [0, 655], { ...CLAMP, easing: SWEEP });
  const topY = interpolate(frame, [archiveAt, bf(16)], [150, 3120], { ...CLAMP, easing: Easing.inOut(Easing.quad) });
  const edge = wipe * (BW + BH);
  const archive = frame >= archiveAt;

  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 40%, ${C.ink} 45%, ${C.deep} 130%)` }}>
      <Kicker n="AutoTech Insights" at={-8} style={{ position: "absolute", left: 110, top: 50 }}>
        {archive ? "On Substack · all twenty top posts" : "On Substack"}
      </Kicker>
      <Browser w={BW} h={BH} title="AutoTech Insights · autotechinsights.com" style={{ left: 210, top: 118 + (1 - enter) * 100 }}>
        {archive ? (
          <Shot page="top" state="after" y={topY} />
        ) : (
          <>
            <Shot page="home" state="before" y={homeY} />
            <Shot
              page="home"
              state="after"
              y={homeY}
              style={{ clipPath: `polygon(0 0, ${edge}px 0, ${edge - BH}px ${BH}px, 0 ${BH}px)` }}
            />
            {wipe > 0.001 && wipe < 0.999 ? (
              <div
                style={{
                  position: "absolute",
                  left: edge - 3,
                  top: 0,
                  width: 6,
                  height: BH * 1.4143,
                  background: C.signal,
                  transformOrigin: "50% 0",
                  rotate: "45deg",
                }}
              />
            ) : null}
          </>
        )}
      </Browser>
      <Toggle next={archive ? 1 : wipe} />
    </AbsoluteFill>
  );
};
