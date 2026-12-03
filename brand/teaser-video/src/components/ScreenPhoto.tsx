import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender } from "remotion";

// The photo treatment from the guidelines: a portrait read for light, then drawn through the 45° screen.
// Neutral ink and paper on the face. Deep Signal only enters the ground at the edge of the vignette.
const INK = [11, 13, 16];
const PAPER = [243, 243, 240];
const DEEP = [14, 59, 38];
const mix3 = (p: number[], q: number[], t: number) => [
  Math.round(p[0] + (q[0] - p[0]) * t),
  Math.round(p[1] + (q[1] - p[1]) * t),
  Math.round(p[2] + (q[2] - p[2]) * t),
];
const ground = (e: number) => mix3(INK, DEEP, e * 0.9);
const tone = (d: Uint8ClampedArray, i: number) =>
  Math.pow(
    Math.min(1, Math.max(0, ((d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722) / 255 - 0.16) / 0.66)),
    1.08,
  );

const sample = (img: HTMLImageElement, w: number, h: number, fy: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * k;
  const dh = img.naturalHeight * k;
  x.imageSmoothingQuality = "high";
  x.drawImage(img, (w - dw) / 2, (h - dh) * fy, dw, dh);
  return x.getImageData(0, 0, w, h).data;
};

export const ScreenPhoto: React.FC<{
  src: string;
  width: number;
  height: number;
  /** Size of one screen cell in pixels. Large values read as coarse diamonds. */
  cell: number;
  /** How far the vignette pulls the edges down to the ground. */
  vig?: number;
  /** Vertical focus of the crop, 0 = top, 1 = bottom. */
  fy?: number;
  style?: React.CSSProperties;
}> = ({ src, width, height, cell, vig = 0.8, fy = 0.5, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const handle = delayRender("Loading " + src);
    const im = new Image();
    im.onload = () => {
      setImg(im);
      continueRender(handle);
    };
    im.onerror = () => continueRender(handle);
    im.src = src;
  }, [src]);

  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv || !img) return;
    const x = cv.getContext("2d")!;
    const W = width;
    const H = height;
    const cy = fy * 0.3 + 0.33;
    const edge = (nx: number, ny: number) =>
      Math.min(1, Math.max(0, (Math.hypot(nx - 0.5, (ny - cy) * 0.9) - 0.3) / 0.34));
    const c = cell * Math.SQRT2;
    const hc = c / 2;
    const sw = Math.ceil(W / hc) + 2;
    const sh = Math.ceil(H / hc) + 2;
    const d = sample(img, sw, sh, fy);
    const g = x.createRadialGradient(W * 0.5, H * cy, W * 0.3, W * 0.5, H * cy, Math.max(W, H) * 0.66);
    g.addColorStop(0, `rgb(${ground(0)})`);
    g.addColorStop(1, `rgb(${ground(1)})`);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    for (let j = 0; j < sh; j++) {
      for (let i = 0; i * c < W + c; i++) {
        const px = i * c + (j & 1) * hc;
        const py = j * hc;
        const sx = Math.min(sw - 1, Math.round(px / hc));
        const e = edge(px / W, py / H);
        const t = tone(d, (j * sw + sx) * 4) * (1 - vig * e);
        const h = hc * Math.sqrt(t) * 1.03;
        if (h < 0.35) continue;
        x.fillStyle = `rgb(${mix3(ground(e), PAPER, Math.min(1, t * 0.88 + 0.12))})`;
        x.beginPath();
        x.moveTo(px, py - h);
        x.lineTo(px + h, py);
        x.lineTo(px, py + h);
        x.lineTo(px - h, py);
        x.fill();
      }
    }
  });

  return <canvas ref={ref} width={width} height={height} style={{ display: "block", width, height, ...style }} />;
};
