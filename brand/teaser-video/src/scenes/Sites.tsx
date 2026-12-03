import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, F, bf } from "../brand/tokens";
import sites from "../sites.json";
import { CLAMP, Kicker, Label, LOCK, SWEEP } from "../components/ui";

type Site = keyof typeof sites;

/** A captured page, positioned as if scrolled to `y` (in the page's own CSS pixels). */
const Page: React.FC<{ site: Site; width: number; height: number; y: number }> = ({ site, width, height, y }) => {
  const s = sites[site];
  const k = width / s.width;
  const view = height / k;
  const top = Math.max(0, Math.min(s.height - view, y));
  return (
    <div style={{ position: "relative", width, height, overflow: "hidden", background: C.ink }}>
      {s.tiles
        .filter((t) => t.y + t.h > top - 300 && t.y < top + view + 300)
        .map((t) => (
          <Img
            key={t.file}
            src={staticFile(`sites/${t.file}`)}
            style={{ position: "absolute", left: 0, top: (t.y - top) * k, width, height: t.h * k }}
          />
        ))}
    </div>
  );
};

const Browser: React.FC<{ w: number; h: number; url: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  w,
  h,
  url,
  children,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      width: w,
      height: h + 52,
      borderRadius: 16,
      overflow: "hidden",
      background: "#15181C",
      boxShadow: "0 60px 120px -40px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.12)",
      ...style,
    }}
  >
    <div style={{ height: 52, display: "flex", alignItems: "center", padding: "0 20px", gap: 9 }}>
      {[0, 1, 2].map((d) => (
        <div key={d} style={{ width: 12, height: 12, borderRadius: 6, background: "rgba(255,255,255,.2)" }} />
      ))}
      <div
        style={{
          marginLeft: 22,
          height: 30,
          flex: 1,
          maxWidth: 620,
          borderRadius: 8,
          background: "rgba(255,255,255,.07)",
          display: "flex",
          alignItems: "center",
          padding: "0 14px",
          fontFamily: F.mono,
          fontSize: 16,
          letterSpacing: "0.02em",
          color: "rgba(255,255,255,.72)",
        }}
      >
        {url}
      </div>
    </div>
    {children}
  </div>
);

// Scroll stops, in page pixels. Each one holds for a beat or so before the next sweep.
const JON_STOPS = [0, 0, 1960, 1960, 3180, 3180, 5600, 5600, 7640, 7640];
const JON_BEATS = [0, 2, 3.5, 5, 6.5, 7.5, 9, 10, 11, 12];
const JON_MOBILE = [0, 0, 2150, 2150, 4250, 4250, 7500, 7500, 9950, 9950];
const GUIDE_STOPS = [0, 2380, 7340, 9070, 11330, 14420, 17500, 21500];

/** 08 Websites: Jon's personal site on desktop and phone, then the live guidelines. */
export const Sites: React.FC = () => {
  const frame = useCurrentFrame();
  const swap = bf(12);
  const jonFrames = JON_BEATS.map((b) => bf(b));
  const jonY = interpolate(frame, jonFrames, JON_STOPS, { ...CLAMP, easing: SWEEP });
  const mobY = interpolate(frame, jonFrames, JON_MOBILE, { ...CLAMP, easing: SWEEP });
  const enter = interpolate(frame, [0, 20], [0, 1], { ...CLAMP, easing: LOCK });

  const g = Math.min(GUIDE_STOPS.length - 1, Math.max(0, Math.floor((frame - swap) / bf(1))));
  const gAt = swap + g * bf(1);
  const gp = interpolate(frame, [gAt, gAt + 9], [0, 1], { ...CLAMP, easing: LOCK });
  const guideY = g === 0 ? 0 : GUIDE_STOPS[g - 1] + (GUIDE_STOPS[g] - GUIDE_STOPS[g - 1]) * gp;
  const swapP = interpolate(frame, [swap, swap + 14], [0, 1], { ...CLAMP, easing: LOCK });

  return (
    <AbsoluteFill
      style={{ background: `radial-gradient(120% 90% at 50% 40%, ${C.ink} 45%, ${C.deep} 130%)` }}
    >
      <Kicker n="08" at={2} style={{ position: "absolute", left: 110, top: 74 }}>
        Websites
      </Kicker>
      <Label at={6} color="rgba(255,255,255,.7)" style={{ position: "absolute", right: 110, top: 74 }}>
        {frame < swap ? "Jon Lamb · personal site" : "Brand guidelines · live"}
      </Label>

      {frame < swap ? (
        <>
          <Browser
            w={1360}
            h={790}
            url="autotech-insights-brand.vercel.app/jon"
            style={{ left: 110, top: 150 + (1 - enter) * 120, opacity: enter }}
          >
            <Page site="jon-d" width={1360} height={790} y={jonY} />
          </Browser>
          <div
            style={{
              position: "absolute",
              left: 1420,
              top: 280 + (1 - interpolate(frame, [6, 28], [0, 1], { ...CLAMP, easing: LOCK })) * 160,
              opacity: interpolate(frame, [6, 16], [0, 1], CLAMP),
              width: 390,
              height: 730,
              borderRadius: 54,
              padding: 12,
              background: "#15181C",
              boxShadow: "0 60px 120px -30px rgba(0,0,0,.85), 0 0 0 1px rgba(255,255,255,.16)",
            }}
          >
            <div style={{ borderRadius: 42, overflow: "hidden" }}>
              <Page site="jon-m" width={366} height={706} y={mobY} />
            </div>
          </div>
        </>
      ) : (
        <Browser
          w={1560}
          h={836}
          url="autotech-insights-brand.vercel.app"
          style={{ left: 180, top: 140 + (1 - swapP) * 80, opacity: swapP }}
        >
          <Page site="guide-d" width={1560} height={836} y={guideY} />
        </Browser>
      )}
    </AbsoluteFill>
  );
};
