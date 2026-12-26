"use client";

import React, { Component, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { createTimeline, createTimer, type Timeline } from "animejs";
import "animejs/adapters/three";
import { DNA_QUALITY, DnaModel } from "./dnaModel";
import { MAX_BANDS, MAX_CLEAR } from "./dnaUniforms";
import {
  buildTrack,
  placeCamera,
  cameraStory,
  shotAt,
  type Pose,
  type Track,
} from "./cameraRig";
import { StudioLight } from "./StudioLight";
import { cameraDebug } from "./cameraDebug";
import { whenReady } from "@/lib/motion";

const { damp } = THREE.MathUtils;
const UP = new THREE.Vector3(0, 1, 0);

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}


const passageHeight = (region: Element, kind: "dusk" | "dawn") =>
  region.querySelector<HTMLElement>(`[data-passage="${kind}"]`)?.offsetHeight ?? 0;

/** A block's place on the page, measured once per layout instead of per frame. */
interface Block {
  el: HTMLElement;
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** Inside a pinned stage it does not scroll evenly, so it is measured live. */
  live: boolean;
  dusk: number;
  dawn: number;
}

function measure(root: ParentNode, selector: string): Block[] {
  return [...root.querySelectorAll<HTMLElement>(selector)].flatMap((el) => {
    const rect = el.getBoundingClientRect();
    if (!rect.height) return [];
    return {
      el,
      left: rect.left,
      right: rect.right,
      top: rect.top + window.scrollY,
      bottom: rect.bottom + window.scrollY,
      live: Boolean(el.closest(".sticky")),
      dusk: passageHeight(el, "dusk"),
      dawn: passageHeight(el, "dawn"),
    };
  });
}

/** Its edges on screen as [top, bottom], or null when it is out of reach. */
function onScreen(block: Block, scroll: number, vh: number, reach = 0) {
  let top = block.top - scroll;
  let bottom = block.bottom - scroll;
  if (block.live) ({ top, bottom } = block.el.getBoundingClientRect());
  return bottom < -reach || top > vh + reach ? null : ([top, bottom] as const);
}

interface StageProps {
  containerRef: React.RefObject<HTMLElement | null>;
  compact: boolean;
  still: boolean;
  onSlow: () => void;
}

/** A dead canvas paints opaque white over the page, so report it at once. */
function ContextGuard({ onLost }: { onLost: () => void }) {
  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost);
    // Removed before the renderer releases its own context on unmount.
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [canvas, onLost]);
  return null;
}

function Molecule({ containerRef, compact, still, onSlow }: StageProps) {
  const advance = useThree((s) => s.advance);
  const size = useThree((s) => s.size);
  const dirty = useRef(true);
  const invalidate = useCallback(() => {
    dirty.current = true;
  }, []);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const modelRef = useRef<DnaModel | null>(null);
  const holder = useRef<THREE.Group>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const motion = useRef({
    track: null as Track | null,
    story: null as Timeline | null,
    nights: [] as Block[],
    windows: [] as Block[],
    copy: [] as Block[],
    pose: { azimuth: 0 } as Pose,
    target: new THREE.Vector3(),
    pointer: 0,
    pointerTarget: 0,
    slowFrames: 0,
    shadowAge: 1,
    frames: 0,
  });

  // The model owns its GPU resources, so its lifetime is tied to one effect.
  useEffect(() => {
    const group = holder.current;
    if (!group) return;
    const model = new DnaModel(DNA_QUALITY[compact ? "low" : "high"]);
    modelRef.current = model;
    group.add(model.root);
    // Let the shaders compile in the background before the first reveal.
    model.root.visible = false;
    let live = true;
    let stop = () => {};
    let opening: Timeline | undefined;
    const reveal = () => {
      if (!live) return;
      model.root.visible = true;
      invalidate();
      if (still) {
        model.uniforms.uIntro.value = 1;
        return;
      }
      // The molecule is lit, not switched on: the key light rises as the camera
      // draws back from close by.
      stop = whenReady(() => {
        const intro = createTimeline({ id: "Hero DNA reveal", onUpdate: invalidate });
        intro.add(model.uniforms.uIntro, {
          id: "Camera draws back",
          value: { from: 0, to: 1 },
          duration: 3000,
          ease: "out(3)",
        }, 0);
        if (key.current)
          intro.add(key.current, {
            id: "Key light rises",
            intensity: { from: 0.3, to: 2.5 },
            duration: 2600,
            ease: "inOut(2)",
          }, 200);
        if (rim.current)
          intro.add(rim.current, {
            id: "Rim light leads",
            intensity: { from: 3.4, to: 1.3 },
            duration: 2400,
            ease: "out(2)",
          }, 0);
        intro.init();
        opening = intro;
      });
    };
    const timer = setTimeout(() => {
      gl.compileAsync(scene, camera).then(reveal, reveal);
    }, 60);
    invalidate();
    return () => {
      live = false;
      stop();
      opening?.cancel();
      clearTimeout(timer);
      group.remove(model.root);
      model.dispose();
      modelRef.current = null;
    };
  }, [compact, still, invalidate, gl, scene, camera]);

  // One clock for the page, the Anime.js engine: this runs right after the scroll
  // has moved, in the same frame, so the picture and the page can never be a frame apart. It
  // draws only when the scroll position changed or something asked for it.
  useEffect(() => {
    let last = -1;
    const timer = createTimer({ onUpdate: () => {
      const at = window.scrollY;
      if (at === last && !dirty.current && !cameraDebug()?.frozen) return;
      last = at;
      dirty.current = false;
      advance(performance.now() / 1000);
    } });
    return () => {
      timer.cancel();
    };
  }, [advance]);

  useEffect(() => {
    motion.current.track = null;
    invalidate();
  }, [invalidate, size]);

  // Pointer moves and changes of layout ask for a frame of their own.
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (still || e.pointerType !== "mouse") return;
      motion.current.pointerTarget = e.clientX / window.innerWidth - 0.5;
      invalidate();
    };
    // New pages and changes of layout move the shots, without a scroll event.
    const relayout = () => {
      motion.current.track = null;
      invalidate();
    };
    const pages = new MutationObserver(relayout);
    const layout = new ResizeObserver(relayout);
    if (containerRef.current) {
      pages.observe(containerRef.current, { childList: true, subtree: true });
      layout.observe(containerRef.current);
    }
    window.addEventListener("pointermove", onPointer, { passive: true });
    invalidate();
    return () => {
      pages.disconnect();
      layout.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, [containerRef, invalidate, still]);

  useFrame((state, rawDelta) => {
    const container = containerRef.current;
    const model = modelRef.current;
    if (!container || !model?.root.visible) return;
    const s = motion.current;
    const delta = Math.min(rawDelta, 0.05);
    const vh = state.size.height;
    const { uniforms } = model;
    const dpr = state.gl.getPixelRatio();

    // 1. Where on the page is the camera?
    const scroll = still ? 0 : window.scrollY;
    let unsettled = s.frames++ < 12;
    if (!s.track) {
      const scenes = [...container.querySelectorAll<HTMLElement>("[data-dna-scene]")];
      s.nights = measure(container, "[data-night]");
      s.windows = compact && !still ? measure(container, "[data-dna-window]") : [];
      s.copy = measure(container, "[data-clear]");
      s.track = buildTrack(still ? scenes.slice(0, 1) : scenes, compact ? "compact" : "wide");
      s.story?.cancel();
      s.story = cameraStory(s.track, s.pose);
    }
    const pose = s.pose;
    s.story?.seek(scroll, true);
    const shot = shotAt(s.track, scroll);
    if (still) pose.day = 0;

    // 2. Read the page: which ground is on screen, and what is being read?
    const page = window.scrollY;
    let nights = 0;
    s.nights.forEach((block, i) => {
      // Without motion the molecule belongs to the opening screen only.
      const at = nights < MAX_BANDS && !(still && i > 0) && onScreen(block, page, vh);
      if (!at) return;
      const top = i === 0 && block.top < 2 ? -vh : at[0];
      uniforms.uNight.value[nights++].set(
        (vh - at[1]) * dpr,
        (vh - at[1] + block.dawn + 1) * dpr,
        (vh - top - block.dusk - 1) * dpr,
        (vh - top) * dpr
      );
    });
    for (let i = nights; i < MAX_BANDS; i++) uniforms.uNight.value[i].set(-2, -1, -2, -1);

    let windows = 0;
    s.windows.forEach((block) => {
      const at = windows < MAX_BANDS && onScreen(block, page, vh);
      if (!at) return;
      const feather = (at[1] - at[0]) * 0.3;
      uniforms.uWindow.value[windows++].set(
        (vh - at[1]) * dpr,
        (vh - at[1] + feather) * dpr,
        (vh - at[0] - feather) * dpr,
        (vh - at[0]) * dpr
      );
    });
    for (let i = windows; i < MAX_BANDS; i++) uniforms.uWindow.value[i].set(-2, -1, -2, -1);

    let clear = 0;
    s.copy.forEach((block) => {
      const at = clear < MAX_CLEAR && onScreen(block, page, vh, 130);
      if (!at) return;
      uniforms.uClear.value[clear++].set(
        block.left * dpr,
        (vh - at[1]) * dpr,
        block.right * dpr,
        (vh - at[0]) * dpr
      );
    });
    uniforms.uClearCount.value = clear;
    uniforms.uFeather.value =
      THREE.MathUtils.clamp(state.size.width * 0.075, 48, 130) * dpr;

    // 3. Fly the camera. The molecule itself never moves.
    s.pointer = damp(s.pointer, s.pointerTarget, 2.5, delta);
    if (Math.abs(s.pointer - s.pointerTarget) > 0.002) unsettled = true;
    const arriving = 1 - uniforms.uIntro.value;

    const debug = cameraDebug();
    if (debug?.frozen) Object.assign(pose, debug.frozen);
    // Copied, so the story itself stays exact.
    const seen = { ...pose };
    seen.azimuth += s.pointer * 0.1 - arriving * 0.55;
    seen.distance -= arriving * 0.42;
    // Shots are framed for 16:10. In a narrower window the camera stands back.
    if (!compact) seen.distance += Math.log(Math.max(1, (1.6 * vh) / state.size.width));
    const camera = state.camera as THREE.PerspectiveCamera;
    placeCamera(camera, seen, state.size.width, vh, s.target);

    // 4. The studio. Its lights stand around the camera, so whichever side is
    // being shown is properly lit, and highlights glide along the strands.
    const light = (l: THREE.DirectionalLight | null, x: number, y: number, z: number) => {
      if (!l) return;
      l.position.set(x, y, z).applyAxisAngle(UP, seen.azimuth).add(s.target);
      l.target.position.copy(s.target);
      l.target.updateMatrixWorld();
    };
    light(key.current, 5, 6.5, 7);
    light(fill.current, -7, 0.5, 6);
    light(rim.current, -5, 3, -7);
    state.scene.environmentRotation.y = seen.azimuth;

    uniforms.uCover.value.set(seen.day, seen.night);
    // The energy runs along the ladder as the page is read, and back again.
    uniforms.uWave.value = Math.sin((scroll / vh) * 0.9 - 0.5) * 0.8;
    state.gl.getDrawingBufferSize(uniforms.uScreen.value);
    uniforms.uPixels.value = (vh * dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(15)));
    uniforms.uAxisDepth.value = Math.exp(seen.distance);
    uniforms.uDepthRange.value = 1.35;
    if (holder.current)
      holder.current.visible =
        windows > 0 || seen.day > 0.01 || (nights > 0 && seen.night > 0.01);
    // The shadows are drawn on every second frame: the light turns far too slowly
    // for that to show. The last frame before a rest always has them up to date.
    const shadows = state.gl.shadowMap;
    shadows.autoUpdate = false;
    s.shadowAge += 1;
    if (s.shadowAge >= 2) {
      s.shadowAge = 0;
      shadows.needsUpdate = true;
    } else unsettled = true;
    debug?.report({ shot, pose: seen, camera, target: s.target, scroll: scroll / vh, track: s.track });
    if (debug?.frozen) unsettled = true;

    // 5. Lower the resolution if this device cannot keep up.
    if (rawDelta < 0.2) {
      s.slowFrames = Math.max(0, s.slowFrames + (rawDelta > 0.021 ? 1 : -1));
      if (s.slowFrames > 40) {
        s.slowFrames = 0;
        onSlow();
      }
    }

    if (unsettled) invalidate();
  });

  return (
    <>
      <directionalLight
        ref={key}
        intensity={still ? 2.5 : 0.3}
        color="#fff4e6"
        castShadow={!compact}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-radius={4}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={1}
        shadow-camera-far={24}
      />
      <directionalLight ref={fill} intensity={0.4} color="#dbe6ff" />
      <directionalLight ref={rim} intensity={1.3} color="#b9cdf5" />
      <group ref={holder} />
    </>
  );
}

export default function DnaHelixScene({
  containerRef,
  compact,
  still,
  onError,
  onLost,
}: Omit<StageProps, "onSlow"> & { onError: () => void; onLost: () => void }) {
  // Least and most pixels per CSS pixel, step by step for slower devices.
  const steps = compact
    ? [[1.25, 1.5], [1, 1.2], [1, 1]]
    : [[1, 1.5], [1, 1.25], [0.8, 1]];
  const [step, setStep] = useState(0);

  return (
    <CanvasErrorBoundary onError={onError}>
      <Canvas
        frameloop="never"
        // Clicks belong to the page, and the library turns pointer events back on.
        style={{ pointerEvents: "none" }}
        dpr={steps[step] as [number, number]}
        shadows={compact ? false : "percentage"}
        resize={{ scroll: false }}
        camera={{ position: [0, 0, 23], fov: 30, near: 0.5, far: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.NeutralToneMapping,
        }}
      >
        <ContextGuard onLost={onLost} />
        <StudioLight intensity={0.72} />
        <Molecule
          containerRef={containerRef}
          compact={compact}
          still={still}
          onSlow={() => setStep((n) => Math.min(n + 1, steps.length - 1))}
        />
      </Canvas>
    </CanvasErrorBoundary>
  );
}
