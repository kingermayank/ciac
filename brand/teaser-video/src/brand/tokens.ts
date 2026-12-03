// Thermal Signal tokens, as published in the brand guidelines.
export const C = {
  ink: "#0B0D10",
  paper: "#F3F3F0",
  white: "#FFFFFF",
  signal: "#1F9D55",
  deep: "#0E3B26",
  lime: "#E6F4C7",
} as const;

export const F = {
  sans: "ATI Sans",
  mono: "ATI Mono",
  wide: "ATI Wide",
} as const;

export const FPS = 30;
export const W = 1920;
export const H = 1080;

// The music runs at 118.2 BPM. Scene cuts and accents sit on this grid.
export const BEAT = 0.507606 * FPS;
/** Frames for a number of beats. */
export const bf = (beats: number) => Math.round(beats * BEAT);

// Scene boundaries, in beats from the start of the track.
export const CUTS = {
  open: 0,
  topics: 16,
  marks: 28,
  substack: 36,
  covers: 52,
  linkedin: 60,
  work: 72,
  sites: 92,
  close: 112,
} as const;
export const TOTAL_FRAMES = 1890;
export const FINAL_HIT = 1862;
