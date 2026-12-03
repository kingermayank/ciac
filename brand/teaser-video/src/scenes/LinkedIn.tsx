import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, F, bf } from "../brand/tokens";
import { piece } from "../components/pieces";
import { CLAMP, Headline, Kicker, LOCK, SWEEP } from "../components/ui";

const CW = 800;
const SCALE = 0.92;
const BANNER = 200;
const AV = 172;
const HEADLINE =
  "Automotive Technology & GTM Strategist | AI, Data & Capital Transforming Automotive | Executive Leadership & Strategic Advisory";

const TODAY_POSTS = ["today/ecosystems.jpg", "today/algorithms.jpg", "today/data-war.jpg"];
const NEW_POSTS = ["pieces/post-01-stat-dark.jpg", "pieces/post-03-quote-portrait-dark.jpg", "pieces/post-09-contrarian-dark.jpg"];

const bar = (w: number | string, o = 0.12): React.CSSProperties => ({ width: w, height: 10, borderRadius: 5, background: `rgba(11,13,16,${o})` });

/** A profile card in the shape of a LinkedIn profile: banner, photo, name, headline, recent posts. */
const Profile: React.FC<{ next: boolean }> = ({ next }) => (
  <div
    style={{
      width: CW,
      borderRadius: 16,
      overflow: "hidden",
      background: C.white,
      boxShadow: "0 60px 120px -40px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.12)",
      fontFamily: F.sans,
      color: C.ink,
    }}
  >
    <div style={{ position: "relative", height: BANNER }}>
      {next ? (
        <Img src={piece("pieces/linkedin-banner-jon-lamb-a-dark.jpg")} style={{ width: CW, height: BANNER, objectFit: "cover", display: "block" }} />
      ) : (
        <div style={{ width: CW, height: BANNER, background: "linear-gradient(120deg, #A9B8BC 0%, #C9D4D6 55%, #B4C2C6 100%)" }} />
      )}
      <Img
        src={piece("jon/jon-lamb-portrait.jpg")}
        style={{
          position: "absolute",
          left: 30,
          top: BANNER - AV * 0.62,
          width: AV,
          height: AV,
          borderRadius: AV,
          border: `5px solid ${C.white}`,
          boxSizing: "border-box",
          objectFit: "cover",
          filter: next ? "grayscale(1) contrast(1.08)" : "none",
        }}
      />
    </div>
    <div style={{ padding: `${AV * 0.38 + 18}px 32px 26px` }}>
      <div style={{ fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.1 }}>Jon Lamb</div>
      <div style={{ fontSize: 19, lineHeight: 1.36, marginTop: 10, color: "rgba(11,13,16,.82)", maxWidth: 690 }}>{HEADLINE}</div>
      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
        <div style={{ padding: "9px 24px", borderRadius: 30, background: "#0A66C2", color: C.white, fontSize: 17, fontWeight: 600 }}>Follow</div>
        <div style={{ padding: "8px 24px", borderRadius: 30, border: "1.5px solid #0A66C2", color: "#0A66C2", fontSize: 17, fontWeight: 600 }}>Message</div>
        <div style={{ padding: "8px 24px", borderRadius: 30, border: "1.5px solid rgba(11,13,16,.55)", color: "rgba(11,13,16,.7)", fontSize: 17, fontWeight: 600 }}>More</div>
      </div>
    </div>
    <div style={{ borderTop: "8px solid #F4F2EE", padding: "22px 32px 30px" }}>
      <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.01em" }}>Activity</div>
      <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
        {(next ? NEW_POSTS : TODAY_POSTS).map((src) => (
          <div key={src} style={{ width: 234, height: 292, overflow: "hidden", border: "1px solid rgba(11,13,16,.12)", borderRadius: 8 }}>
            {next ? (
              <Img src={piece(src)} style={{ width: 234, height: 292, objectFit: "cover", display: "block" }} />
            ) : (
              <>
                <div style={{ padding: "14px 14px 12px", display: "flex", flexDirection: "column", gap: 9 }}>
                  <div style={bar("92%")} />
                  <div style={bar("70%")} />
                </div>
                <Img src={staticFile(src)} style={{ width: 234, height: 132, objectFit: "cover", display: "block" }} />
                <div style={{ padding: "14px 14px 0", display: "flex", flexDirection: "column", gap: 9 }}>
                  <div style={bar("84%", 0.2)} />
                  <div style={bar("46%")} />
                  <div style={{ ...bar("60%", 0.08), marginTop: 14 }} />
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const Chip: React.FC<{ children: React.ReactNode; next?: boolean }> = ({ children, next }) => (
  <div
    style={{
      display: "inline-block",
      padding: "11px 24px",
      marginBottom: 22,
      fontFamily: F.mono,
      fontSize: 22,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: C.ink,
      background: next ? C.lime : C.paper,
    }}
  >
    {children}
  </div>
);

/** LinkedIn: the profile as it is today, then with the new photo, banner and posts. */
export const LinkedIn: React.FC = () => {
  const frame = useCurrentFrame();
  const pairAt = bf(4);
  const soloAt = bf(8);
  const enter = interpolate(frame, [-6, 18], [0, 1], { ...CLAMP, easing: LOCK });
  const pair = interpolate(frame, [pairAt - 4, pairAt + 16], [0, 1], { ...CLAMP, easing: LOCK });
  const solo = interpolate(frame, [soloAt - 2, soloAt + 14], [0, 1], { ...CLAMP, easing: SWEEP });
  const todayX = interpolate(pair, [0, 1], [592, 160]) - solo * 900;
  const top = 128;

  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 40%, ${C.ink} 45%, ${C.deep} 130%)` }}>
      <Kicker n="Jon Lamb" at={-8} style={{ position: "absolute", left: 110, top: 50 }}>
        On LinkedIn
      </Kicker>

      <div style={{ position: "absolute", left: todayX, top: top + (1 - enter) * 100, opacity: 1 - solo, scale: SCALE, transformOrigin: "0 0" }}>
        <Chip>Today</Chip>
        <Profile next={false} />
      </div>

      {frame >= pairAt - 4 ? (
        <div
          style={{
            position: "absolute",
            left: 1024,
            top: top + (1 - pair) * 120,
            scale: SCALE,
            transformOrigin: "0 0",
            opacity: interpolate(frame, [pairAt + 1, pairAt + 9], [0, 1], CLAMP),
          }}
        >
          <Chip next>With the new brand</Chip>
          <Profile next />
        </div>
      ) : null}

      <Headline
        at={soloAt + 6}
        lines={["Where the", "industry meets", "Jon first."]}
        size={118}
        style={{ position: "absolute", left: 110, bottom: 118 }}
      />
    </AbsoluteFill>
  );
};
