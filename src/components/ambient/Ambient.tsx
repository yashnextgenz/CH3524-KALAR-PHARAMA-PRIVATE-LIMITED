"use client";

import React, { useEffect, useRef } from "react";
import { animate, createTimer } from "animejs";
import { useMotion } from "@/lib/motion";
import { SCENES, TONES, type Light, type Scene, type SceneName } from "./scenes";

/**
 * How the light meets what comes before or after it:
 *   cut      it runs to the edge
 *   soft     it dies away, where the same ground goes on
 *   passage  it dies away inside a dusk or dawn, see `Night`
 *   cross    (top only) it overlaps the end of the daylight above and takes over
 */
type Edge = "cut" | "soft" | "passage";

/**
 * There is nothing sharp in this picture, so it is painted very small and the
 * GPU stretches it: all the lights of a scene cost one plain layer on screen.
 */
const WIDE = [128, 80];
const UPRIGHT = [56, 96];
/**
 * Milliseconds between pictures. The light moves about half a pixel in that time,
 * and less on a small screen, so more would cost battery and show nothing.
 */
const PACE = 40;
const PACE_SMALL = 66;
/** On a device that has trouble keeping up, see `three/dnaQuality.ts`. */
const PACE_LOW = 120;

/**
 * Seconds for one crossing. No two share a factor, and every light draws its
 * five from a different place in the list, so the same picture does not return
 * within any visit.
 */
const TIDES = [23, 31, 19, 41, 29, 37, 17, 43, 47, 53];

/** Falls away like light, not in a straight line, so it has no edge to see. */
const FALL = [[0, 1], [0.1, 0.94], [0.22, 0.8], [0.35, 0.6], [0.48, 0.39], [0.61, 0.21], [0.74, 0.09], [0.87, 0.025], [1, 0]];

/** Where a light has wandered to: x and y in % of the screen, turn in degrees. */
interface Wander {
  x: number;
  y: number;
  turn: number;
  swell: number;
  glow: number;
}

class Painter {
  readonly wander: Wander[];
  /** While a clock paints, the scroll need not ask as well. */
  paced = false;
  /** Height of a passage in screens, read when the layout changes. */
  private passage = 0;
  private ctx: CanvasRenderingContext2D | null;
  private fills: CanvasGradient[] = [];
  private lights: readonly Light[];
  private grid: number[];

  constructor(private root: HTMLElement, private canvas: HTMLCanvasElement, scene: Scene) {
    const small = window.innerWidth < 768;
    this.grid = small ? UPRIGHT : WIDE;
    [canvas.width, canvas.height] = this.grid;
    this.lights = small ? scene.lights.slice(0, 3) : scene.lights;
    this.wander = this.lights.map(() => ({ x: 0, y: 0, turn: 0, swell: 1, glow: 1 - 0.18 * scene.life }));
    // Kept in main memory: at this size that is quicker than a trip to the GPU.
    this.ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (this.ctx)
      for (const { tone } of this.lights) {
        const fill = this.ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        for (const [at, alpha] of FALL) fill.addColorStop(at, `rgb(${TONES[tone]} / ${alpha})`);
        this.fills.push(fill);
      }
  }

  layout() {
    this.passage = parseFloat(getComputedStyle(this.root).getPropertyValue("--fade")) / 100;
    this.paint();
  }

  paint() {
    const { ctx, canvas, root } = this;
    const [WIDTH, HEIGHT] = this.grid;
    if (!ctx) return;
    const vw = window.innerWidth;
    const vh = canvas.offsetHeight;
    const { top, bottom, height } = root.getBoundingClientRect();
    if (!vh || bottom < 0 || top > vh) return;

    // The scroll is one input: 0 as this stretch arrives, 1 as it leaves.
    const read = Math.min(1, Math.max(0, (vh - top) / (height + vh)));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    this.lights.forEach((light, i) => {
      const { x, y, turn, swell, glow } = this.wander[i];
      const [goX, goY] = light.go ?? [0, 0];
      // On an upright screen a light keeps some of its breadth.
      const w = (light.w / 200) * Math.max(vw, vh * 0.7) * swell;
      const h = (light.h / 200) * vh * swell;
      ctx.setTransform(WIDTH / vw, 0, 0, HEIGHT / vh, 0, 0);
      ctx.translate(((light.x + goX * read + x) / 100) * vw, ((light.y + goY * read + y) / 100) * vh);
      ctx.rotate(((light.r + turn) * Math.PI) / 180);
      ctx.scale(w, h);
      ctx.globalAlpha = (light.o[0] + (light.o[1] - light.o[0]) * read) * glow;
      ctx.fillStyle = this.fills[i];
      ctx.fillRect(-1, -1, 2, 2);
    });

    // Let it die away towards the ends of the stretch.
    const stage = Math.max(top, Math.min(0, bottom - vh));
    ctx.setTransform(1, 0, 0, HEIGHT / vh, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "destination-in";
    this.fade(root.dataset.top, top - stage, 1, vh);
    this.fade(root.dataset.bottom, bottom - stage, -1, vh);
  }

  private fade(edge: string | undefined, at: number, way: 1 | -1, vh: number) {
    if (!edge || edge === "cut") return;
    const { ctx } = this;
    let near = 0;
    let far = vh * 0.32;
    if (edge === "passage") {
      const passage = this.passage * vh;
      // Gone before the passage reaches ivory
      near = passage * 0.12;
      far = passage * 0.95;
    }
    const from = at + near * way;
    const to = at + far * way;
    if (way > 0 ? to < 0 : to > vh) return;
    const mask = ctx!.createLinearGradient(0, from, 0, to);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      mask.addColorStop(t, `rgb(0 0 0 / ${t * t * (3 - 2 * t)})`);
    }
    ctx!.fillStyle = mask;
    ctx!.fillRect(0, 0, this.grid[0], vh);
  }
}

/**
 * Living light for one stretch of the page. Put it first inside a positioned
 * block. Two things move it: the scroll carries the lights along their way, and
 * in between they wander by themselves. All of it rests while off screen, and
 * with reduced motion only the scroll is left.
 */
export function Ambient({
  scene: name,
  top = "cut",
  bottom = "cut",
}: {
  scene: SceneName;
  top?: Edge | "cross";
  bottom?: Edge;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const painter = useRef<Painter | null>(null);
  const scene: Scene = SCENES[name];

  // The light itself. It stands complete without any movement.
  useEffect(() => {
    if (!ref.current || !canvas.current) return;
    const own = new Painter(ref.current, canvas.current, scene);
    painter.current = own;
    const root = ref.current;
    const paint = () => own.layout();
    paint();
    root.dataset.lit = "";
    const layout = new ResizeObserver(paint);
    layout.observe(root);
    const onScroll = () => {
      if (!own.paced) own.paint();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      layout.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", paint);
    };
  }, [scene]);

  // Its wandering.
  useMotion(ref, ({ root }) => {
    const own = painter.current;
    if (!own) return;
    const { life } = scene;
    const tides = own.wander.flatMap((light, i) => {
      const way = i % 2 ? -1 : 1;
      const tide = (n: number) => ({
        duration: TIDES[(i * 3 + n) % TIDES.length] * 1000,
        ease: "inOutSine",
        loop: true,
        alternate: true,
        autoplay: false,
      });
      const across = 13 * life * way;
      const along = -11 * life * way;
      const turn = 13 * life * way;
      const swell = 0.16 * life;
      return [
        animate(light, { x: { from: -across, to: across }, ...tide(0) }),
        animate(light, { y: { from: -along, to: along }, ...tide(1) }),
        animate(light, { turn: { from: -turn, to: turn }, ...tide(2) }),
        animate(light, { swell: { from: 1 - swell, to: 1 + swell }, ...tide(3) }),
        animate(light, { glow: { from: 1 - 0.36 * life, to: 1 }, ...tide(4) }),
      ];
    });
    // Everything starts halfway across, which is where the still picture has it.
    tides.forEach((tide) => tide.seek(tide.iterationDuration / 2, true));

    const pace = window.innerWidth < 768 ? PACE_SMALL : PACE;
    let last = 0;
    const clock = createTimer({
      autoplay: false,
      onUpdate: () => {
        const now = performance.now();
        const low = document.documentElement.dataset.tier === "low";
        if (now - last < (low ? PACE_LOW : pace)) return;
        last = now;
        own.paint();
      },
    });
    const all = [...tides, clock];
    own.paced = true;
    const watch = new IntersectionObserver(([{ isIntersecting }]) =>
      all.forEach((item) => (isIntersecting ? item.resume() : item.pause()))
    );
    watch.observe(root);
    return () => {
      own.paced = false;
      watch.disconnect();
    };
  }, [scene]);

  return (
    <div ref={ref} className="ambient" data-top={top} data-bottom={bottom} aria-hidden="true">
      <canvas ref={canvas} className="ambient-stage" />
    </div>
  );
}
