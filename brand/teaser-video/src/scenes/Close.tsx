import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { markHeight } from "../brand/scan";
import { C, F, FINAL_HIT, FPS, H, W, bf, CUTS } from "../brand/tokens";
import { SignalScan } from "../components/SignalScan";
import { CLAMP, Label, Rise, SWEEP } from "../components/ui";

/** Close: both marks on one stage, one system. */
export const Close: React.FC = () => {
  const frame = useCurrentFrame();
  const hit = FINAL_HIT - bf(CUTS.close);
  const jlW = 290;
  const atiW = 600;
  const gap = 150;
  const jlH = markHeight("jl", jlW);
  const atiH = markHeight("ati", atiW);
  const x0 = (W - (jlW + gap + atiW)) / 2;
  const cy = 350;
  const a = interpolate(frame, [0, 30], [0.25, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const out = interpolate(frame, [hit + 2, hit + 20], [1, 0], { ...CLAMP, easing: SWEEP });
  const pulse = interpolate(frame, [hit - 2, hit, hit + 12], [0, 1, 0], CLAMP);

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <AbsoluteFill style={{ opacity: out }}>
        <SignalScan
          width={W}
          height={H}
          t={60 + (frame / FPS) * 1.8}
          places={[
            { mark: "jl", w: jlW, x: x0, y: cy - jlH / 2, a },
            { mark: "ati", w: atiW, x: x0 + jlW + gap, y: cy - atiH / 2, a },
          ]}
          heat={0.55 + pulse * 0.5}
          cell={6.5}
          band={1}
          bandX={interpolate(frame, [4, 120], [-0.35, 1.35], { ...CLAMP, easing: SWEEP })}
          glow={0.5 + pulse * 0.5}
          glowAt={[0.5, 0.36]}
          style={{ position: "absolute", inset: 0 }}
        />
        <div
          style={{
            position: "absolute",
            left: x0 + jlW + gap / 2 - 30,
            top: cy - 34,
            width: 60,
            textAlign: "center",
            fontFamily: F.sans,
            fontWeight: 300,
            fontSize: 56,
            lineHeight: "68px",
            color: C.lime,
            opacity: interpolate(frame, [14, 30], [0, 0.9], CLAMP),
          }}
        >
          ×
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 656, textAlign: "center" }}>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 104,
              letterSpacing: "-0.045em",
              lineHeight: 1,
              color: C.white,
              fontVariationSettings: '"opsz" 32',
            }}
          >
            <Rise at={10}>Jon Lamb × AutoTech Insights</Rise>
          </div>
          <Label at={26} size={26} style={{ marginTop: 40 }}>
            One system · Thermal Signal
          </Label>
          <Label at={40} size={24} color="rgba(255,255,255,.62)" style={{ marginTop: 20, textTransform: "none", letterSpacing: "0.04em" }}>
            autotech-insights-brand.vercel.app
          </Label>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
