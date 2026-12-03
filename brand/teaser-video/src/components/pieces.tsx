import React from "react";
import { Img, staticFile } from "remotion";

export const logo = (name: string) => staticFile(`brand/logos/${name}.svg`);
export const piece = (path: string) => staticFile(`brand/${path}`);

/** The brand's one cut: every corner taken off at 45°. */
export const cut = (n: number) =>
  `polygon(${n}px 0, calc(100% - ${n}px) 0, 100% ${n}px, 100% calc(100% - ${n}px), calc(100% - ${n}px) 100%, ${n}px 100%, 0 calc(100% - ${n}px), 0 ${n}px)`;

/** An image at a fixed box, cropped to cover it. */
export const Pic: React.FC<{
  src: string;
  w: number;
  h: number;
  style?: React.CSSProperties;
  fit?: "cover" | "contain";
}> = ({ src, w, h, style, fit = "cover" }) => (
  <Img src={src} style={{ display: "block", width: w, height: h, objectFit: fit, ...style }} />
);
