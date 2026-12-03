import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { C, bf } from "../brand/tokens";
import { piece } from "../components/pieces";
import { CLAMP, Headline, Kicker, LOCK } from "../components/ui";

const SLUGS = [
  "01-ecosystems-cars", "02-ai-predictive-analytics", "03-ai-dealership-advertising", "04-you-bought-the-tool",
  "05-connected-car-data-war", "06-before-ai-agents", "07-agi-vs-sgi", "08-ai-audience-decisions",
  "09-connected-car-control", "10-auto-finance", "11-tokenization", "12-blockchain-and-retailing",
  "13-margin-mirage", "14-authentic-ai", "15-dealerships-as-platforms", "16-ai-customer-engagement",
  "17-web3-automotive-retail", "18-online-marketplaces", "19-p2p-lending-blockchain", "20-immutable-ledger",
];
const cover = (k: number) => piece(`covers/${SLUGS[k]}.jpg`);

// The strip steps through eight covers, then pulls back to show all twenty.
const STRIP = [3, 4, 12, 8, 5, 14, 10, 16];
const CW = 1390;
const CH = 1000;
const GW = 330;
const GH = 238;
const GAP = 12;

/** Cover art: the top twenty articles, re-covered. */
export const Covers: React.FC = () => {
  const frame = useCurrentFrame();
  const gridAt = bf(4);
  const step = bf(0.5);
  const pos = Math.min(STRIP.length - 1, Math.floor(frame / step));
  const snap = interpolate(frame - pos * step, [0, 5], [1, 0], { ...CLAMP, easing: LOCK });

  // The grid starts zoomed on the cover the strip ended on.
  const last = STRIP[STRIP.length - 1];
  const gx = 111 + (last % 5) * (GW + GAP) + GW / 2;
  const gy = 46 + Math.floor(last / 5) * (GH + GAP) + GH / 2;
  const z = interpolate(frame, [gridAt, gridAt + 20], [CW / GW, 1], { ...CLAMP, easing: LOCK });
  const dim = interpolate(frame, [bf(5.5), bf(5.5) + 12], [1, 0.26], CLAMP);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {frame < gridAt ? (
        <>
          {[-1, 0, 1].map((o) => {
            const k = STRIP[(pos + o + STRIP.length) % STRIP.length];
            return (
              <Img
                key={o}
                src={cover(k)}
                style={{
                  position: "absolute",
                  left: (1920 - CW) / 2 + (o + snap) * (CW + 40),
                  top: 40,
                  width: CW,
                  height: CH,
                  opacity: o === 0 ? 1 : 0.32,
                }}
              />
            );
          })}
          <Kicker n="AutoTech Insights" at={-8} style={{ position: "absolute", left: 110, top: 110 }}>
            New cover art
          </Kicker>
        </>
      ) : (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity: dim,
              transformOrigin: `${gx}px ${gy}px`,
              transform: `translate(${(960 - gx) * (z - 1) / (CW / GW - 1)}px, ${(540 - gy) * (z - 1) / (CW / GW - 1)}px) scale(${z})`,
            }}
          >
            {SLUGS.map((s, k) => (
              <Img
                key={s}
                src={cover(k)}
                style={{
                  position: "absolute",
                  left: 111 + (k % 5) * (GW + GAP),
                  top: 46 + Math.floor(k / 5) * (GH + GAP),
                  width: GW,
                  height: GH,
                }}
              />
            ))}
          </div>
          <Kicker n="AutoTech Insights" at={bf(5.5) + 2} style={{ position: "absolute", left: 110, top: 110 }}>
            New cover art
          </Kicker>
          <Headline
            at={bf(5.5) + 4}
            lines={["His top 20 articles.", "One look."]}
            size={148}
            style={{ position: "absolute", left: 110, bottom: 118 }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
