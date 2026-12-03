import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { C, F, bf } from "../brand/tokens";
import { piece } from "../components/pieces";
import { CLAMP, Headline, Kicker } from "../components/ui";

// Jon's beats, each with a headline he actually published and its new cover.
const TOPICS = [
  { cover: "01-ecosystems-cars", topic: "Platforms & ecosystems", lines: ["Ecosystems > Cars"], size: 176 },
  { cover: "09-connected-car-control", topic: "Connected vehicles", lines: ["The Connected Car Is Not", "the Story. Control Is."], size: 116 },
  { cover: "04-you-bought-the-tool", topic: "Dealer technology", lines: ["You Bought the Tool.", "You Skipped the Point."], size: 116 },
  { cover: "07-agi-vs-sgi", topic: "AI in automotive retail", lines: ["AGI vs. SGI: The AI Reality", "Check for Automotive Retail"], size: 108 },
  { cover: "10-auto-finance", topic: "Auto finance", lines: ["Revolutionizing Auto Finance:", "Empowering Dealerships", "in a Complex Market"], size: 100 },
  { cover: "17-web3-automotive-retail", topic: "Blockchain, Web3 & tokenization", lines: ["Decentralized Future:", "Unleashing Web3 in", "Automotive Retail"], size: 108 },
];
const PER = 2;

/** What Jon writes about: six beats of the industry, two beats of music each. */
export const Topics: React.FC = () => {
  const frame = useCurrentFrame();
  const k = Math.min(TOPICS.length - 1, Math.max(0, Math.floor(frame / bf(PER))));
  const t = TOPICS[k];
  const at = bf(k * PER);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Img
        key={t.cover}
        src={piece(`covers/${t.cover}.jpg`)}
        style={{
          position: "absolute",
          inset: 0,
          width: 1920,
          height: 1080,
          objectFit: "cover",
          opacity: 0.62,
          scale: interpolate(frame, [at, at + bf(PER)], [1.04, 1.1]),
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(11,13,16,.9) 0%, rgba(11,13,16,.55) 55%, rgba(11,13,16,.1) 100%), linear-gradient(0deg, rgba(11,13,16,.8) 0%, rgba(11,13,16,0) 55%)",
        }}
      />
      <Kicker n="AutoTech Insights" at={-8} style={{ position: "absolute", left: 110, top: 110 }}>
        What Jon writes about
      </Kicker>
      <div
        style={{
          position: "absolute",
          right: 110,
          top: 110,
          fontFamily: F.mono,
          fontSize: 24,
          letterSpacing: "0.08em",
          color: "rgba(255,255,255,.6)",
        }}
      >
        {String(k + 1).padStart(2, "0")} / {String(TOPICS.length).padStart(2, "0")}
      </div>

      <div key={k} style={{ position: "absolute", left: 110, right: 110, bottom: 118 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 34,
            opacity: interpolate(frame, [at - 2, at + 6], [0, 1], CLAMP),
          }}
        >
          <div style={{ width: 16, height: 16, background: C.signal }} />
          <div
            style={{
              fontFamily: F.mono,
              fontSize: 30,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: C.lime,
            }}
          >
            {t.topic}
          </div>
        </div>
        <Headline at={at - 5} stagger={3} lines={t.lines} size={t.size} />
      </div>
    </AbsoluteFill>
  );
};
