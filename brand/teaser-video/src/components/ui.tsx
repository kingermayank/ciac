import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, F } from "../brand/tokens";

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** The brand's "lock" curve: fast in, long settle. */
export const LOCK = Easing.bezier(0.16, 1, 0.3, 1);
export const SWEEP = Easing.bezier(0.65, 0, 0.35, 1);

/** 0 to 1 from `at` over `dur` frames, on the lock curve. */
export const useLock = (at: number, dur = 22) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [at, at + dur], [0, 1], { ...CLAMP, easing: LOCK });
};

/** A line of text that rises out of a mask. */
export const Rise: React.FC<{
  at: number;
  dur?: number;
  out?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ at, dur = 24, out, children, style }) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [at, at + dur], [0, 1], { ...CLAMP, easing: LOCK });
  const outP = out === undefined ? 0 : interpolate(frame, [out, out + 10], [0, 1], { ...CLAMP, easing: SWEEP });
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.14em", marginBottom: "-0.14em", ...style }}>
      <div style={{ translate: `0 ${(1 - inP) * 108 - outP * 108}%`, opacity: frame < at ? 0 : 1 }}>{children}</div>
    </div>
  );
};

/** Display headline in ATI Sans, set as the guidelines set it. */
export const Headline: React.FC<{
  lines: React.ReactNode[];
  at: number;
  out?: number;
  size?: number;
  color?: string;
  stagger?: number;
  style?: React.CSSProperties;
}> = ({ lines, at, out, size = 124, color = C.white, stagger = 4, style }) => (
  <div
    style={{
      fontFamily: F.sans,
      fontWeight: 400,
      fontSize: size,
      lineHeight: 0.98,
      letterSpacing: "-0.045em",
      color,
      fontVariationSettings: '"opsz" 32',
      ...style,
    }}
  >
    {lines.map((l, i) => (
      <Rise key={i} at={at + i * stagger} out={out === undefined ? undefined : out + i * 2}>
        {l}
      </Rise>
    ))}
  </div>
);

/** Mono label: uppercase, +8% tracking. */
export const Label: React.FC<{
  children: React.ReactNode;
  at?: number;
  out?: number;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, at = 0, out, size = 24, color = C.lime, style }) => {
  const frame = useCurrentFrame();
  const o =
    interpolate(frame, [at, at + 12], [0, 1], CLAMP) *
    (out === undefined ? 1 : interpolate(frame, [out, out + 8], [1, 0], CLAMP));
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: size,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        lineHeight: 1.2,
        color,
        opacity: o,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Section kicker: number, rule, name. */
export const Kicker: React.FC<{
  n: string;
  children: React.ReactNode;
  at?: number;
  out?: number;
  color?: string;
  rule?: string;
  style?: React.CSSProperties;
}> = ({ n, children, at = 0, out, color = C.lime, rule = C.signal, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 20], [0, 1], { ...CLAMP, easing: LOCK });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, ...style }}>
      <Label at={at} out={out} color={color}>
        {n}
      </Label>
      <div
        style={{
          width: 64 * p,
          height: 3,
          background: rule,
          opacity: out === undefined ? 1 : interpolate(frame, [out, out + 8], [1, 0], CLAMP),
        }}
      />
      <Label at={at + 4} out={out} color={color}>
        {children}
      </Label>
    </div>
  );
};
