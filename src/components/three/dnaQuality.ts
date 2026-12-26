import type * as THREE from "three";

/**
 * How much work the picture may be. Every tier shows the same model, materials,
 * light and camera flight; what changes is the number of pixels, how finely and
 * how often shadows are drawn, and how much dust hangs in the air.
 */
export interface Tier {
  name: "high" | "mid" | "low";
  /** Least and most drawing-buffer pixels per CSS pixel. */
  dpr: [number, number];
  /** Size of the shadow map, or 0 for none, and the frames between two of them. */
  shadow: number;
  shadowEvery: number;
  /** Share of the dust that is drawn. */
  dust: number;
}

const WIDE: Tier[] = [
  { name: "high", dpr: [1, 1.5], shadow: 2048, shadowEvery: 2, dust: 1 },
  { name: "mid", dpr: [1, 1.25], shadow: 1024, shadowEvery: 3, dust: 0.7 },
  { name: "low", dpr: [0.8, 1], shadow: 1024, shadowEvery: 4, dust: 0.4 },
];

/** Small screens never had shadows: the parts are too small there to show them. */
const COMPACT: Tier[] = [
  { name: "high", dpr: [1.25, 1.5], shadow: 0, shadowEvery: 1, dust: 1 },
  { name: "mid", dpr: [1, 1.2], shadow: 0, shadowEvery: 1, dust: 0.7 },
  { name: "low", dpr: [0.85, 1], shadow: 0, shadowEvery: 1, dust: 0.4 },
];

/** Milliseconds a drawn frame may take on average before the picture gets lighter. */
const BUDGET = 21;
/** Beyond this even the lightest tier is no pleasure, and the still picture is. */
const HOPELESS = 90;
/** Frames judged together, or this many ms if they come slowly. */
const WINDOW = 45;
const PATIENCE = 2000;
/** Milliseconds not judged at the start and after a change. */
const SETTLE = 700;

/** Remembered while the visitor goes from page to page. */
let learned = 0;

type Context = WebGL2RenderingContext | WebGLRenderingContext;

function rendererName(gl: Context) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
}

/** No graphics hardware: every pixel would be drawn by the processor. */
export const drawnBySoftware = (gl: Context) =>
  /swiftshader|llvmpipe|softpipe|basic render/i.test(rendererName(gl));

/** A first guess from what the browser tells about the device. */
function guess(gl: Context) {
  const name = rendererName(gl);
  // Phones and laptops of the smallest kind, whatever else they report.
  if (/mali-(4|t[678])|adreno \(tm\) [345]\d\d|powervr|hd graphics [2-5]\d\d\d?\b/i.test(name)) return 2;
  const cores = navigator.hardwareConcurrency || 8;
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
  if (cores <= 2 || memory <= 2) return 2;
  if (cores <= 4 || memory <= 4) return 1;
  return 0;
}

/**
 * Chooses a tier and, when frames keep taking too long, moves one step down. It
 * never moves back up during a visit, so the picture cannot flicker between two.
 */
export class Quality {
  private tiers: Tier[];
  private level: number;
  private spent = 0;
  private frames = 0;
  private settling = SETTLE;
  private despair = 0;

  constructor(renderer: THREE.WebGLRenderer, compact: boolean) {
    this.tiers = compact ? COMPACT : WIDE;
    this.level = Math.max(learned, guess(renderer.getContext()));
    learned = this.level;
    this.announce();
  }

  get tier() {
    return this.tiers[this.level];
  }

  get pixelRatio() {
    const [least, most] = this.tier.dpr;
    return Math.min(most, Math.max(least, window.devicePixelRatio));
  }

  /**
   * Takes how long one frame took, of those that follow another. Says `lighter`
   * when the tier has changed, and `stop` when nothing helps.
   */
  judge(ms: number): "fine" | "lighter" | "stop" {
    // The page was in the background, or the machine asleep.
    if (ms > 1500) return "fine";
    if (this.settling > 0) {
      this.settling -= ms;
      return "fine";
    }
    this.frames++;
    // One stumble must not decide.
    this.spent += Math.min(ms, 200);
    if (this.frames < WINDOW && this.spent < PATIENCE) return "fine";
    const average = this.spent / this.frames;
    this.spent = 0;
    this.frames = 0;
    if (average <= BUDGET) return "fine";
    if (this.level === this.tiers.length - 1) {
      this.despair = average > HOPELESS ? this.despair + 1 : 0;
      return this.despair >= 2 ? "stop" : "fine";
    }
    learned = ++this.level;
    this.settling = SETTLE;
    this.announce();
    return "lighter";
  }

  /** The stylesheet and the background light follow the same judgement. */
  private announce() {
    document.documentElement.dataset.tier = this.tier.name;
  }
}
