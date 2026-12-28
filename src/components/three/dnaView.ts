import * as THREE from "three";
import { createTimeline, createTimer, type Timeline } from "animejs";
import { DNA_QUALITY, DNA_SIZE, DnaModel } from "./dnaModel";
import { MAX_BANDS, MAX_CLEAR } from "./dnaUniforms";
import { buildTrack, placeCamera, cameraStory, shotAt, standBack, type Pose, type Track } from "./cameraRig";
import { drawnBySoftware, Quality } from "./dnaQuality";
import { studioLight } from "./softBoxes";
import { cameraDebug } from "./cameraDebug";
import { breathe, inSlices } from "./slices";
import { whenReady } from "@/lib/motion";

const { damp } = THREE.MathUtils;
const UP = new THREE.Vector3(0, 1, 0);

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

export interface ViewOptions {
  /** The page the camera flies along. */
  page: HTMLElement;
  /** Where the canvas goes. Its size is the picture's. */
  frame: HTMLElement;
  compact: boolean;
  still: boolean;
  onError: () => void;
  onLost: () => void;
}

/**
 * The scene, its renderer and its one loop, in plain Three.js. React only starts
 * and ends it, so no frame ever goes through a component. Everything made here is
 * released in `dispose`.
 */
export class DnaView {
  private renderer: THREE.WebGLRenderer;
  private quality: Quality;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.5, 60);
  private key = new THREE.DirectionalLight("#fff4e6", 0.3);
  private fill = new THREE.DirectionalLight("#dbe6ff", 0.4);
  private rim = new THREE.DirectionalLight("#b9cdf5", 1.3);
  private page: HTMLElement;
  private frame: HTMLElement;
  private compact: boolean;
  private still: boolean;
  private onError: () => void;
  private model: DnaModel | null = null;
  private shown = false;
  private live = true;
  private dirty = true;
  private drawnAt = 0;
  private shadowAge = 1;
  private size = { width: 1, height: 1 };
  private undo: (() => void)[] = [];
  private motion = {
    track: null as Track | null,
    story: null as Timeline | null,
    nights: [] as Block[],
    windows: [] as Block[],
    copy: [] as Block[],
    pose: { azimuth: 0 } as Pose,
    target: new THREE.Vector3(),
    pointer: 0,
    pointerTarget: 0,
    frames: 0,
  };

  /** Throws when there is no WebGL, or no graphics hardware behind it. */
  constructor(options: ViewOptions) {
    const { page, frame, compact, still, onError, onLost } = options;
    this.page = page;
    this.frame = frame;
    this.compact = compact;
    this.still = still;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      // Without graphics hardware the still picture is shown: the processor alone
      // manages two or three frames a second, and the page would crawl with it.
      failIfMajorPerformanceCaveat: true,
    });
    if (drawnBySoftware(renderer.getContext())) {
      renderer.dispose();
      renderer.forceContextLoss();
      throw new Error("WebGL has no graphics hardware here");
    }
    this.renderer = renderer;
    this.onError = onError;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = !compact;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    // Reading a program's log makes the page wait for the graphics driver.
    renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    this.quality = new Quality(renderer, compact);

    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%";
    frame.append(canvas);
    // A dead canvas paints opaque white over the page, so it is reported at once.
    canvas.addEventListener("webglcontextlost", onLost);
    this.undo.push(() => canvas.removeEventListener("webglcontextlost", onLost));

    this.lights();
    this.resize();
    this.listen();
    this.build().catch((error) => {
      console.error(error);
      if (this.live) onError();
    });
  }

  private lights() {
    const { key, scene, compact } = this;
    if (this.still) key.intensity = 2.5;
    key.castShadow = !compact;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.04;
    key.shadow.radius = 4;
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 24 });
    key.shadow.camera.updateProjectionMatrix();
    scene.add(key, this.fill, this.rim);
  }

  /** The page can be read and scrolled while this goes on, a slice at a time. */
  private async build() {
    await breathe();
    if (!this.live) return;
    const studio = await studioLight(this.renderer);
    if (!this.live) return studio.dispose();
    this.undo.push(() => studio.dispose());
    await breathe();
    this.scene.environment = studio.texture;
    this.scene.environmentIntensity = 0.72;

    const model = new DnaModel(DNA_QUALITY[this.compact ? "low" : "high"]);
    this.undo.push(() => model.dispose());
    await inSlices(model.build(), () => this.live);
    if (!this.live) return;
    this.model = model;
    this.applyTier();
    this.scene.add(model.root);
    // Let the shaders compile in the background before the first reveal.
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => {});
    if (!this.live) return;
    await breathe();
    if (this.live) this.reveal(model);
  }

  private reveal(model: DnaModel) {
    this.shown = true;
    this.invalidate();
    if (this.still) {
      model.uniforms.uIntro.value = 1;
      return;
    }
    // The molecule is lit, not switched on: the key light rises as the camera
    // draws back from close by.
    this.undo.push(whenReady(() => {
      const intro = createTimeline({ id: "Hero DNA reveal", onUpdate: this.invalidate });
      intro.add(model.uniforms.uIntro, {
        id: "Camera draws back",
        value: { from: 0, to: 1 },
        duration: 3000,
        ease: "out(3)",
      }, 0);
      intro.add(this.key, {
        id: "Key light rises",
        intensity: { from: 0.3, to: 2.5 },
        duration: 2600,
        ease: "inOut(2)",
      }, 200);
      intro.add(this.rim, {
        id: "Rim light leads",
        intensity: { from: 3.4, to: 1.3 },
        duration: 2400,
        ease: "out(2)",
      }, 0);
      intro.init();
      this.undo.push(() => intro.cancel());
    }));
  }

  private invalidate = () => {
    this.dirty = true;
  };

  /** Changes of layout move the shots, without a scroll event. */
  private relayout = () => {
    this.motion.track = null;
    this.dirty = true;
  };

  private resize = () => {
    const width = this.frame.clientWidth || 1;
    const height = this.frame.clientHeight || 1;
    this.size = { width, height };
    this.camera.aspect = width / height;
    this.renderer.setPixelRatio(this.quality.pixelRatio);
    this.renderer.setSize(width, height, false);
    this.relayout();
  };

  /** The picture without the menu, the browser's own bars and a little air. */
  private freeFrame() {
    const { width, height } = this.size;
    const air = Math.min(width, height) * 0.04;
    const menu = document.querySelector("header")?.offsetHeight ?? 0;
    const hidden = Math.max(0, height - window.innerHeight);
    return { width, height, top: menu + air, right: air, bottom: hidden + air, left: air };
  }

  private applyTier() {
    const { tier } = this.quality;
    this.model?.setDust(tier.dust);
    const { shadow } = this.key;
    if (tier.shadow && shadow.mapSize.x !== tier.shadow) {
      shadow.mapSize.set(tier.shadow, tier.shadow);
      shadow.map?.dispose();
      shadow.map = null;
    }
  }

  private listen() {
    const onPointer = (e: PointerEvent) => {
      if (this.still || e.pointerType !== "mouse") return;
      this.motion.pointerTarget = e.clientX / window.innerWidth - 0.5;
      this.invalidate();
    };
    const picture = new ResizeObserver(this.resize);
    picture.observe(this.frame);
    const layout = new ResizeObserver(this.relayout);
    layout.observe(this.page);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", this.relayout);
    document.fonts.ready.then(this.relayout);

    // One clock for the page, the Anime.js engine: this runs right after the
    // scroll has moved, in the same frame, so the picture and the page can never
    // be a frame apart. It draws only when the scroll position changed or
    // something asked for it, so a page at rest costs nothing.
    let last = -1;
    let ticked = 0;
    let drew = false;
    const clock = createTimer({
      onUpdate: () => {
        const at = window.scrollY;
        const now = performance.now();
        const took = now - ticked;
        ticked = now;
        const wanted = at !== last || this.dirty || Boolean(cameraDebug()?.frozen);
        // Only a frame that follows another tells how fast this device is.
        if (wanted && drew) this.weigh(took);
        drew = wanted && this.shown;
        if (!wanted || !this.live) return;
        last = at;
        this.dirty = false;
        this.draw();
      },
    });
    this.undo.push(() => {
      clock.cancel();
      picture.disconnect();
      layout.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", this.relayout);
    });
  }

  /** Goes one step lighter, or gives up, if this device cannot keep up. */
  private weigh(ms: number) {
    const verdict = this.quality.judge(ms);
    if (verdict === "lighter") {
      this.applyTier();
      this.resize();
    } else if (verdict === "stop") this.onError();
  }

  private draw() {
    const { model, quality, page: container } = this;
    if (!model || !this.shown) return;
    const now = performance.now();
    const elapsed = now - this.drawnAt;
    this.drawnAt = now;
    const s = this.motion;
    const delta = Math.min(elapsed / 1000, 0.05);
    const { width, height: vh } = this.size;
    const { uniforms } = model;
    const dpr = this.renderer.getPixelRatio();

    // 1. Where on the page is the camera?
    const scroll = this.still ? 0 : window.scrollY;
    let unsettled = s.frames++ < 12;
    if (!s.track) {
      const scenes = [...container.querySelectorAll<HTMLElement>("[data-dna-scene]")];
      s.nights = measure(container, "[data-night]");
      s.windows = this.compact && !this.still ? measure(container, "[data-dna-window]") : [];
      s.copy = measure(container, "[data-clear]");
      s.track = buildTrack(
        this.still ? scenes.slice(0, 1) : scenes,
        this.compact ? "compact" : "wide",
        this.freeFrame()
      );
      s.story?.cancel();
      s.story = cameraStory(s.track, s.pose);
    }
    const pose = s.pose;
    s.story?.seek(scroll, true);
    const shot = shotAt(s.track, scroll);
    if (this.still) pose.day = 0;

    // 2. Read the page: which ground is on screen, and what is being read?
    const page = window.scrollY;
    let nights = 0;
    s.nights.forEach((block, i) => {
      // Without motion the molecule belongs to the opening screen only.
      const at = nights < MAX_BANDS && !(this.still && i > 0) && onScreen(block, page, vh);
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
      THREE.MathUtils.clamp(width * 0.075, 48, 130) * dpr;

    // 3. Fly the camera. The molecule itself never moves.
    s.pointer = damp(s.pointer, s.pointerTarget, 2.5, delta);
    if (Math.abs(s.pointer - s.pointerTarget) > 0.002) unsettled = true;
    const arriving = 1 - uniforms.uIntro.value;

    const debug = cameraDebug();
    if (debug?.frozen) Object.assign(pose, debug.frozen);
    // Copied, so the story itself stays exact.
    const seen = { ...pose };
    seen.azimuth += s.pointer * 0.1 - arriving * 0.22;
    seen.distance -= arriving * 0.2;
    if (!this.compact) seen.distance += standBack(width, vh);
    const { camera } = this;
    placeCamera(camera, seen, width, vh, s.target);

    // 4. The studio. Its lights stand around the camera, so whichever side is
    // being shown is properly lit, and highlights glide along the strands.
    const light = (l: THREE.DirectionalLight, x: number, y: number, z: number) => {
      l.position.set(x, y, z).applyAxisAngle(UP, seen.azimuth).add(s.target);
      l.target.position.copy(s.target);
      l.target.updateMatrixWorld();
    };
    light(this.key, 5, 6.5, 7);
    light(this.fill, -7, 0.5, 6);
    light(this.rim, -5, 3, -7);
    this.scene.environmentRotation.y = seen.azimuth;

    uniforms.uCover.value.set(seen.day, seen.night);
    // The energy runs along the ladder as the page is read, and back again.
    uniforms.uWave.value = Math.sin((scroll / vh) * 0.9 - 0.5) * 0.8;
    this.renderer.getDrawingBufferSize(uniforms.uScreen.value);
    uniforms.uPixels.value = (vh * dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(seen.lens / 2)));
    uniforms.uAxisDepth.value = Math.exp(seen.distance);
    // Seen along its length, the molecule reaches far deeper than across it.
    uniforms.uDepthRange.value =
      1.35 + DNA_SIZE.length * 0.5 * Math.max(0, Math.sin(Math.abs(seen.elevation)) - 0.35);
    model.root.visible =
      windows > 0 || seen.day > 0.01 || (nights > 0 && seen.night > 0.01);
    // The shadows are drawn only every few frames: the light turns far too slowly
    // for that to show. The last frame before a rest always has them up to date.
    if (++this.shadowAge >= quality.tier.shadowEvery) {
      this.shadowAge = 0;
      this.renderer.shadowMap.needsUpdate = true;
    } else unsettled = true;
    debug?.report({ shot, pose: seen, camera, target: s.target, scroll: scroll / vh, track: s.track });
    if (debug?.frozen) unsettled = true;

    // 5. Draw.
    this.renderer.render(this.scene, this.camera);
    if (unsettled) this.invalidate();
  }

  dispose() {
    this.live = false;
    this.undo.forEach((undo) => undo());
    this.motion.story?.cancel();
    this.key.dispose();
    this.renderer.dispose();
    // Hands the memory back now, not when the browser gets round to it.
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }
}
