import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F, bf } from "../brand/tokens";
import { Pic, piece } from "../components/pieces";
import { CLAMP, Headline, Kicker, LOCK } from "../components/ui";

type Item = { src: string; w: number; h: number; dy?: number };
type Flick = { beats: number; name: string; bg: string; dir: "row" | "column"; gap: number; items: Item[] };

const P = (f: string) => `pieces/${f}.jpg`;
const J = (f: string) => `jon/${f}.jpg`;
const A = (f: string) => `artifacts/${f}.jpg`;

// The wall: every portrait piece in the system, drifting in columns.
const WALL = [
  [P("post-01-stat-dark"), J("post-about"), P("post-09-contrarian-dark"), A("a03-poster-control"), P("post-04-quote-text-light")],
  [J("portrait-screen"), P("post-05-carousel-cover-dark"), P("post-02-stat-chart-light"), J("post-event"), A("a02-poster-ecosystems")],
  [P("post-08-carousel-end-cta-signal"), P("post-13-fixed-ops-stat-dark"), J("post-quote-portrait"), P("post-11-new-issue-light"), A("a10-cover-margin-mirage")],
  [P("post-10-contrarian-focus-light"), A("a04-poster-tool"), P("post-03-quote-portrait-dark"), J("linkedin-profile-preview"), P("post-06-carousel-slide-2-light")],
  [P("post-09-contrarian-dark"), P("post-07-carousel-slide-3-light"), J("portrait-screen"), P("post-01-stat-dark"), J("post-about")],
  [A("a03-poster-control"), P("post-11-new-issue-light"), P("post-05-carousel-cover-dark"), P("post-02-stat-chart-light"), J("post-event")],
];

const FLICKS: Flick[] = [
  { beats: 2, name: "In the room · business cards", bg: C.paper, dir: "row", gap: 44, items: [
    { src: J("business-card-front"), w: 790, h: 451, dy: -46 },
    { src: J("business-card-back"), w: 790, h: 451, dy: 46 },
  ] },
  { beats: 2, name: "In the inbox · signature and newsletter", bg: C.paper, dir: "column", gap: 44, items: [
    { src: J("email-signature"), w: 1180, h: 334 },
    { src: P("newsletter-email-header"), w: 1180, h: 295 },
  ] },
  { beats: 1, name: "In the boardroom · deck", bg: C.ink, dir: "row", gap: 0, items: [{ src: P("deck-title-slide-16x9"), w: 1480, h: 832 }] },
  { beats: 1, name: "On stage · speaker and advisory kit", bg: C.paper, dir: "row", gap: 0, items: [{ src: J("speaker-kit-cover"), w: 1480, h: 832 }] },
  { beats: 1, name: "In the feed · the numbers", bg: C.ink, dir: "row", gap: 40, items: [
    { src: P("post-01-stat-dark"), w: 560, h: 700 },
    { src: P("post-02-stat-chart-light"), w: 560, h: 700 },
    { src: P("post-09-contrarian-dark"), w: 560, h: 700 },
  ] },
  { beats: 1, name: "In the feed · carousels", bg: C.paper, dir: "row", gap: 24, items: [
    { src: P("post-05-carousel-cover-dark"), w: 410, h: 512 },
    { src: P("post-06-carousel-slide-2-light"), w: 410, h: 512 },
    { src: P("post-07-carousel-slide-3-light"), w: 410, h: 512 },
    { src: P("post-08-carousel-end-cta-signal"), w: 410, h: 512 },
  ] },
  { beats: 1, name: "In the feed · Jon himself", bg: C.ink, dir: "row", gap: 40, items: [
    { src: J("portrait-screen"), w: 560, h: 700 },
    { src: J("post-about"), w: 560, h: 700 },
    { src: J("post-event"), w: 560, h: 700 },
  ] },
  { beats: 1, name: "On the wall · article posters", bg: C.paper, dir: "row", gap: 24, items: [
    { src: A("a02-poster-ecosystems"), w: 400, h: 533 },
    { src: A("a03-poster-control"), w: 400, h: 533 },
    { src: A("a04-poster-tool"), w: 400, h: 533 },
    { src: A("a10-cover-margin-mirage"), w: 400, h: 533 },
  ] },
  { beats: 1, name: "On LinkedIn · Jon and the company page", bg: C.ink, dir: "column", gap: 24, items: [
    { src: P("linkedin-banner-jon-lamb-a-dark"), w: 1300, h: 325 },
    { src: P("linkedin-banner-ati-company-b-paper"), w: 1300, h: 220 },
    { src: P("linkedin-banner-ati-company-a-dark"), w: 1300, h: 220 },
  ] },
  { beats: 1, name: "On Substack · publication header", bg: C.paper, dir: "column", gap: 30, items: [
    { src: P("substack-header"), w: 1400, h: 350 },
    { src: P("substack-post-thumbnail"), w: 640, h: 359 },
  ] },
];

const frameFor = (bg: string): React.CSSProperties =>
  bg === C.ink
    ? { outline: "1px solid rgba(255,255,255,.16)", outlineOffset: -1 }
    : { boxShadow: "0 36px 70px -28px rgba(11,13,16,.42), 0 0 0 1px rgba(11,13,16,.08)" };

/** Everywhere Jon shows up: the wall of pieces, then one setting per beat. */
export const Work: React.FC = () => {
  const frame = useCurrentFrame();
  const wallEnd = bf(8);

  let start = 8;
  let active = FLICKS[0];
  let activeAt = wallEnd;
  let index = 0;
  FLICKS.forEach((f, k) => {
    if (frame >= bf(start)) {
      active = f;
      activeAt = bf(start);
      index = k;
    }
    start += f.beats;
  });
  const dark = active.bg === C.ink;
  const p = interpolate(frame, [activeAt, activeAt + 10], [0, 1], { ...CLAMP, easing: LOCK });

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {frame < wallEnd ? (
        <>
          <AbsoluteFill style={{ perspective: 2600, opacity: 1 }}>
            <div
              style={{
                position: "absolute",
                left: 560,
                top: -780,
                width: 2300,
                display: "flex",
                gap: 30,
                transformOrigin: "50% 50%",
                transform: `rotateX(50deg) rotateZ(-24deg) scale(${interpolate(frame, [0, wallEnd], [1.02, 1.12])})`,
              }}
            >
              {WALL.map((col, c) => (
                <div
                  key={c}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 30,
                    translate: `0 ${(c % 2 ? -1 : 1) * (frame * 2.6 - 160) + (c % 2 ? 120 : -260)}px`,
                  }}
                >
                  {col.map((src, r) => (
                    <Pic key={r} src={piece(src)} w={358} h={448} style={{ outline: "1px solid rgba(255,255,255,.12)" }} />
                  ))}
                </div>
              ))}
            </div>
          </AbsoluteFill>
          <AbsoluteFill
            style={{ background: `linear-gradient(90deg, ${C.ink} 0%, rgba(11,13,16,.96) 40%, rgba(11,13,16,0) 72%)` }}
          />
          <Kicker n="Jon Lamb" at={-8} style={{ position: "absolute", left: 110, top: 110 }}>
            Every touchpoint
          </Kicker>
          <Headline at={-6} lines={["Wherever Jon", "shows up."]} size={124} style={{ position: "absolute", left: 110, bottom: 118 }} />
        </>
      ) : (
        <AbsoluteFill style={{ backgroundColor: active.bg }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: 960,
              display: "flex",
              flexDirection: active.dir,
              gap: active.gap,
              alignItems: "center",
              justifyContent: "center",
              scale: interpolate(p, [0, 1], [1.05, 1]),
            }}
          >
            {active.items.map((it, k) => (
              <Pic
                key={active.name + k}
                src={piece(it.src)}
                w={it.w}
                h={it.h}
                style={{ ...frameFor(active.bg), translate: `0 ${(it.dy ?? 0) + (1 - p) * (k % 2 ? 26 : -26)}px` }}
              />
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              left: 110,
              right: 110,
              bottom: 62,
              display: "flex",
              justifyContent: "space-between",
              fontFamily: F.mono,
              fontSize: 24,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: dark ? C.lime : C.ink,
            }}
          >
            <span>{active.name}</span>
            <span style={{ opacity: 0.6 }}>
              {String(index + 1).padStart(2, "0")} / {FLICKS.length}
            </span>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
