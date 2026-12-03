import React, { useEffect, useLayoutEffect, useRef } from "react";
import { ScanEngine, ScanFrame } from "../brand/scan";

/** The brand's signature texture, drawn live for the current frame. */
export const SignalScan: React.FC<
  ScanFrame & { width: number; height: number; style?: React.CSSProperties }
> = ({ width, height, style, ...frame }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ScanEngine | null>(null);

  useEffect(
    () => () => {
      engine.current?.dispose();
      engine.current = null;
    },
    [],
  );

  // No dependency list on purpose: the canvas is redrawn for every frame Remotion asks for.
  useLayoutEffect(() => {
    if (!ref.current) return;
    if (!engine.current) engine.current = new ScanEngine(ref.current);
    engine.current.render(frame);
  });

  return <canvas ref={ref} width={width} height={height} style={{ display: "block", width, height, ...style }} />;
};
