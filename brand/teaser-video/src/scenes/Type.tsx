import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, F, bf } from "../brand/tokens";
import { CLAMP, Headline, Kicker, Label, LOCK, Rise } from "../components/ui";

const Row: React.FC<{ at: number; top: number; role: string; face: string; children: React.ReactNode }> = ({
  at,
  top,
  role,
  face,
  children,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 22], [0, 1], { ...CLAMP, easing: LOCK });
  return (
    <div style={{ position: "absolute", left: 760, top, width: 1050, height: 270 }}>
      <div style={{ height: 2, width: `${p * 100}%`, background: "rgba(255,255,255,.22)" }} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22 }}>
        <Label at={at + 2} size={22}>
          {role}
        </Label>
        <Label at={at + 6} size={22} color="rgba(255,255,255,.6)">
          {face}
        </Label>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 82, color: C.white }}>
        <Rise at={at + 4}>{children}</Rise>
      </div>
    </div>
  );
};

/** 03 Type: the three voices, set in real headlines from the publication. */
export const Type: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Kicker n="03" at={-8} style={{ position: "absolute", left: 110, top: 110 }}>
        Type
      </Kicker>
      <Headline
        at={bf(1)}
        lines={["Three voices,", "one rhythm."]}
        size={96}
        style={{ position: "absolute", left: 110, bottom: 118 }}
      />
      <Row at={-8} top={110} role="Sans · read" face="Inter">
        <div style={{ fontFamily: F.sans, fontSize: 120, lineHeight: 1.1, whiteSpace: "nowrap", letterSpacing: "-0.045em", fontVariationSettings: '"opsz" 32' }}>
          The Margin Mirage
        </div>
      </Row>
      <Row at={2 + bf(1)} top={405} role="Mono · label" face="Spline Sans Mono">
        <div style={{ fontFamily: F.mono, fontSize: 58, lineHeight: 1.2, letterSpacing: "0.08em", textTransform: "uppercase", paddingTop: 34 }}>
          Dealer groups · Q2 2026
        </div>
      </Row>
      <Row at={2 + bf(2)} top={700} role="Wide · mark" face="Unbounded Bold">
        <div style={{ display: "flex", alignItems: "baseline", gap: 64 }}>
          <div style={{ fontFamily: F.wide, fontWeight: 700, fontSize: 150, lineHeight: 1, letterSpacing: "-0.02em" }}>ati</div>
          <div style={{ fontFamily: F.sans, fontWeight: 300, fontSize: 132, lineHeight: 1, letterSpacing: "-0.05em", color: C.lime, fontFeatureSettings: '"tnum"' }}>
            13% → 45%
          </div>
        </div>
      </Row>
    </AbsoluteFill>
  );
};
