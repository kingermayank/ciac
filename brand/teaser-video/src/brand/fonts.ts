import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { F } from "./tokens";

// The three brand faces, self-hosted exactly as on the guidelines site.
export const fontsReady = Promise.all([
  loadFont({
    family: F.sans,
    url: staticFile("brand/fonts/Inter-Variable.woff2"),
    weight: "100 900",
  }),
  loadFont({
    family: F.mono,
    url: staticFile("brand/fonts/SplineSansMono-Variable.woff2"),
    weight: "300 700",
  }),
  loadFont({
    family: F.wide,
    url: staticFile("brand/fonts/Unbounded-Bold.woff2"),
    weight: "700",
  }),
]);
