// The signal scan: a mark read like a thermal image through a 45° sensor grid.
// Ported from the guidelines runtime so every frame of the video is drawn by the same shader as the site.
import marksJson from "./marks.json";
import { FS, VS } from "./shader";

type Mark = { b: number[]; d: string };
export const MARKS: Record<string, Mark> = {
  ...(marksJson as Record<string, Mark>),
  bar: { b: [0, 0, 10, 100], d: "M0 0H10V100H0Z" },
  chev: { b: [0, 0, 60, 100], d: "M0 0L22 0L60 50L22 100L0 100L38 50Z" },
};
export type MarkName = "ati" | "jl" | "plate" | "wm" | "wmh" | "bar" | "chev";

/** One mark on the stage. x/y are the top-left corner and w the width, all in stage pixels. */
export type Place = { mark: MarkName; w: number; x: number; y: number; a?: number };

export type ScanFrame = {
  places: Place[];
  /** Shader clock in seconds: drives the ambient drift and the grain. */
  t: number;
  /** 0 = dark ramp (ink to pale lime), 1 = light ramp (paper to deep signal). */
  mode?: number;
  grain?: number;
  heat?: number;
  /** Strength of the diagonal sweep band, and where it sits (0 = left edge, 1 = right edge). */
  band?: number;
  bandX?: number;
  /** Size of one sensor cell in pixels. */
  cell?: number;
  /** A warm spot, as left by the cursor on the site. Position is 0..1 in both axes. */
  glow?: number;
  glowAt?: [number, number];
};

const UNIFORMS = [
  "uN", "uF", "uW", "uR", "uNs", "uFs", "uWs", "uM", "uT", "uMA", "uMode",
  "uG", "uH", "uBand", "uBx", "uStyle", "uCell", "uLayer",
] as const;

export const markHeight = (mark: MarkName, w: number) => {
  const [x0, y0, x1, y1] = MARKS[mark].b;
  return (w * (y1 - y0)) / (x1 - x0);
};

export class ScanEngine {
  private gl: WebGLRenderingContext;
  private U = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  private tN: WebGLTexture;
  private tF: WebGLTexture;
  private tW: WebGLTexture;

  constructor(private cv: HTMLCanvasElement) {
    const gl = cv.getContext("webgl", {
      antialias: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) throw new Error("WebGL is not available");
    this.gl = gl;
    const ext = gl.getExtension("OES_standard_derivatives");
    const sh = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(String(gl.getShaderInfoLog(s)));
      return s;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(
      pr,
      sh(gl.FRAGMENT_SHADER, (ext ? "#extension GL_OES_standard_derivatives : enable\n#define ISO\n" : "") + FS),
    );
    gl.linkProgram(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const k of UNIFORMS) this.U[k] = gl.getUniformLocation(pr, k);
    this.tN = this.tex();
    this.tF = this.tex();
    this.tW = this.tex();
  }

  private tex() {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    return t;
  }

  render(f: ScanFrame) {
    const gl = this.gl;
    const U = this.U;
    const W = this.cv.width;
    const H = this.cv.height;

    // Near and far masks of the marks, then a wide smooth halo built by shrinking and regrowing the far mask.
    const draw = (k: number) => {
      const c = document.createElement("canvas");
      c.width = Math.max(8, Math.round(W / k));
      c.height = Math.max(8, Math.round(H / k));
      const x = c.getContext("2d")!;
      x.fillStyle = "#000";
      x.fillRect(0, 0, c.width, c.height);
      x.fillStyle = "#fff";
      for (const p of f.places) {
        if (p.a !== undefined && p.a <= 0) continue;
        const mk = MARKS[p.mark];
        const [x0, y0, x1] = mk.b;
        const sc = p.w / (x1 - x0) / k;
        x.save();
        x.globalAlpha = p.a === undefined ? 1 : Math.min(1, p.a);
        x.translate(p.x / k, p.y / k);
        x.scale(sc, sc);
        x.translate(-x0, -y0);
        x.fill(new Path2D(mk.d));
        x.restore();
      }
      return c;
    };
    const rs = (src: HTMLCanvasElement, w: number, h: number) => {
      const c = document.createElement("canvas");
      c.width = Math.max(4, Math.round(w));
      c.height = Math.max(4, Math.round(h));
      const x = c.getContext("2d")!;
      x.imageSmoothingEnabled = true;
      x.imageSmoothingQuality = "high";
      x.fillStyle = "#000";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(src, 0, 0, c.width, c.height);
      return c;
    };
    const n = draw(3);
    const far = draw(18);
    let wd = rs(rs(rs(far, far.width / 2, far.height / 2), far.width / 4, far.height / 4), far.width / 7, far.height / 7);
    wd = rs(rs(rs(wd, far.width / 4, far.height / 4), far.width / 2, far.height / 2), far.width, far.height);

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    const up = (unit: number, t: WebGLTexture, c: HTMLCanvasElement) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    };
    up(0, this.tN, n);
    up(1, this.tF, far);
    up(2, this.tW, wd);

    gl.viewport(0, 0, W, H);
    gl.uniform1i(U.uN, 0);
    gl.uniform1i(U.uF, 1);
    gl.uniform1i(U.uW, 2);
    gl.uniform2f(U.uR, W, H);
    gl.uniform2f(U.uNs, n.width, n.height);
    gl.uniform2f(U.uFs, far.width, far.height);
    gl.uniform2f(U.uWs, wd.width, wd.height);
    const at = f.glowAt ?? [0.5, 0.5];
    gl.uniform2f(U.uM, at[0], at[1]);
    gl.uniform1f(U.uMA, f.glow ?? 0);
    gl.uniform1f(U.uT, f.t);
    gl.uniform1f(U.uMode, f.mode ?? 0);
    gl.uniform1f(U.uG, f.grain ?? 0.05);
    gl.uniform1f(U.uH, f.heat ?? 0.55);
    gl.uniform1f(U.uBand, f.band ?? 0);
    gl.uniform1f(U.uBx, f.bandX ?? -1);
    gl.uniform1f(U.uStyle, 1);
    gl.uniform1f(U.uCell, f.cell ?? 6.5);
    gl.uniform1f(U.uLayer, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
