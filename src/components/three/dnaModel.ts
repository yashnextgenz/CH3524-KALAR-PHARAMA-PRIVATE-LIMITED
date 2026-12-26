import * as THREE from "three";
import { pebbleGeometry, tubeSurface } from "./dnaGeometry";
import { surfaceTextures } from "./dnaSurface";
import { lightShaft, particles } from "./dnaAtmosphere";
import { MAX_BANDS, MAX_CLEAR, type DnaUniforms } from "./dnaUniforms";

/**
 * B-form DNA built from real structural data.
 *
 * Base atoms use the standard base reference frame (Olson et al., 2001), in
 * ångströms: x points to the major groove, y along the base pair, z along the
 * helix axis. Phosphates sit at the B-DNA fibre radius, which is what produces
 * the unequal major and minor grooves.
 */
type Element = "C" | "N" | "O";
type Atom = [Element, number, number];
interface Base {
  atoms: Atom[];
  bonds: [number, number][];
}

const BASES: Record<"A" | "T" | "G" | "C", Base> = {
  A: {
    atoms: [
      ["C", -2.479, 5.346], ["N", -1.291, 4.498], ["C", 0.024, 4.897],
      ["N", 0.877, 3.902], ["C", 0.071, 2.771], ["C", 0.369, 1.398],
      ["N", 1.611, 0.909], ["N", -0.668, 0.532], ["C", -1.912, 1.023],
      ["N", -2.32, 2.29], ["C", -1.267, 3.124],
    ],
    bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8], [8, 9], [9, 10], [10, 4], [10, 1]],
  },
  G: {
    atoms: [
      ["C", -2.477, 5.399], ["N", -1.289, 4.551], ["C", 0.023, 4.962],
      ["N", 0.87, 3.969], ["C", 0.071, 2.833], ["C", 0.424, 1.46],
      ["O", 1.554, 0.955], ["N", -0.7, 0.641], ["C", -1.999, 1.087],
      ["N", -2.949, 0.139], ["N", -2.342, 2.364], ["C", -1.265, 3.177],
    ],
    bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8], [8, 9], [8, 10], [10, 11], [11, 4], [11, 1]],
  },
  T: {
    atoms: [
      ["C", -2.481, 5.354], ["N", -1.284, 4.5], ["C", -1.462, 3.135],
      ["O", -2.562, 2.608], ["N", -0.298, 2.407], ["C", 0.994, 2.897],
      ["O", 1.944, 2.119], ["C", 1.106, 4.338], ["C", 2.466, 4.961],
      ["C", -0.024, 5.057],
    ],
    bonds: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [5, 7], [7, 8], [7, 9], [9, 1]],
  },
  C: {
    atoms: [
      ["C", -2.477, 5.402], ["N", -1.285, 4.542], ["C", -1.472, 3.158],
      ["O", -2.628, 2.709], ["N", -0.391, 2.344], ["C", 0.837, 2.868],
      ["N", 1.875, 2.027], ["C", 1.056, 4.275], ["C", -0.023, 5.068],
    ],
    bonds: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [5, 7], [7, 8], [8, 1]],
  },
};

/** Ring perimeters, drawn as filled plates the way structural biology does. */
const RINGS: Record<keyof typeof BASES, number[]> = {
  A: [1, 2, 3, 4, 5, 7, 8, 9, 10],
  G: [1, 2, 3, 4, 5, 7, 8, 10, 11],
  T: [1, 2, 4, 5, 7, 9],
  C: [1, 2, 4, 5, 7, 8],
};

const PAIR = { A: "T", T: "A", G: "C", C: "G" } as const;
/** Hydrogen bonds as [strand I atom, strand II atom]. */
const H_BONDS: Record<string, [number, number][]> = {
  A: [[6, 6], [7, 4]],
  T: [[6, 6], [4, 7]],
  G: [[6, 6], [7, 4], [9, 3]],
  C: [[6, 6], [4, 7], [3, 9]],
};
const SEQUENCE = "GATTACAGCTTGCACGTAAGCTCATGGCATCGTTAGCCATAGCT";

const SCALE = 0.13; // scene units per ångström
const RISE = 3.38;
const TWIST = (Math.PI * 2) / 10.5;
const P_RADIUS = 8.91;
const P_ANGLE = THREE.MathUtils.degToRad(85);
const P_OFFSET = 2.08;
/**
 * Half-axes of the strand's oval cross-section, in ångströms: a slim, rounded
 * band. Its section is what gives the curve a light side and a shaded edge.
 */
const STRAND_WIDTH = 1.3;
const STRAND_DEPTH = 0.46;
/** Radii of the finer parts, in ångströms. */
const PLATE_HALF = 0.22;
const NODE = 0.27;
const ROD = 0.11;
const BRIDGE = 0.05;
/** The arm from a base to its strand, and the size of the fillet joining them. */
const ARM = 0.23;
const FILLET = 0.46;

const COLORS = {
  ivory: new THREE.Color("#E3DED3"),
  cobalt: new THREE.Color("#27436F"),
  bone: new THREE.Color("#D6D0C4"),
  grey: new THREE.Color("#98A2AF"),
  blue: new THREE.Color("#7389AE"),
  navy: new THREE.Color("#3A5078"),
  bridge: new THREE.Color("#8FA0BD"),
};
const BASE_COLOR: Record<keyof typeof BASES, THREE.Color> = {
  A: COLORS.bone,
  G: COLORS.grey,
  T: COLORS.blue,
  C: COLORS.navy,
};

/** Helix frame (z = axis) to scene space (y = axis), keeping it right-handed. */
function toScene(x: number, y: number, z: number, out = new THREE.Vector3()) {
  return out.set(x, z, -y).multiplyScalar(SCALE);
}

/** Point on a phosphate backbone; integer `n` lands on a phosphate. */
function backbonePoint(strand: 1 | -1, n: number, target?: THREE.Vector3) {
  const angle = strand * P_ANGLE + n * TWIST;
  return toScene(
    Math.cos(angle) * P_RADIUS,
    Math.sin(angle) * P_RADIUS,
    n * RISE - strand * P_OFFSET,
    target
  );
}

/**
 * One backbone strand: an oval swept along the helix. Its frame is the helix's
 * own (radial, and across it), so the section can never twist, and both ends
 * close in a dome.
 */
function strandGeometry(strand: 1 | -1, half: number, perPair: number, sides: number) {
  const from = -half - 0.5;
  const length = half * 2 + 1;
  const dome = 0.42; // in base pairs
  const ahead = new THREE.Vector3();
  // Rings crowd towards the ends, where the domes need them.
  const place = (u: number) => {
    const edge = 0.06;
    if (u < edge) return from + dome * (1 - Math.cos((u / edge) * (Math.PI / 2)));
    if (u > 1 - edge)
      return from + length - dome * (1 - Math.cos(((1 - u) / edge) * (Math.PI / 2)));
    return from + dome + ((u - edge) / (1 - 2 * edge)) * (length - 2 * dome);
  };
  // Everything about a ring but the angle is the same all the way round it.
  const frames = new Map<number, { at: THREE.Vector3; radial: THREE.Vector3; across: THREE.Vector3; size: number }>();
  const frameAt = (u: number) => {
    const known = frames.get(u);
    if (known) return known;
    if (frames.size > 8) frames.clear();
    const n = place(u);
    const end = Math.min(n - from, from + length - n) / dome;
    const size = SCALE * (end >= 1 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - end) ** 2)));
    const at = backbonePoint(strand, n);
    backbonePoint(strand, n + 0.01, ahead).sub(at).normalize();
    const radial = new THREE.Vector3(at.x, 0, at.z).normalize();
    const across = new THREE.Vector3().crossVectors(ahead, radial).normalize();
    const made = { at, radial, across, size };
    frames.set(u, made);
    return made;
  };
  const centre = (u: number, out: THREE.Vector3) => backbonePoint(strand, place(u), out);
  return tubeSurface(
    (u, v, out) => {
      const { at, radial, across, size } = frameAt(u);
      const a = v * Math.PI * 2;
      return out
        .copy(at)
        .addScaledVector(across, Math.cos(a) * STRAND_WIDTH * size)
        .addScaledVector(radial, Math.sin(a) * STRAND_DEPTH * size);
    },
    centre,
    Math.round(length * perPair),
    sides,
    [length * 1.1, 2]
  );
}

/** One base as a smooth plate lying in the base-pair plane. */
function plateGeometry(letter: keyof typeof BASES, fine: boolean) {
  const { atoms } = BASES[letter];
  const geometry = pebbleGeometry(
    RINGS[letter].map((i) => new THREE.Vector2(atoms[i][1], atoms[i][2])),
    { corner: 0.36, half: PLATE_HALF, steps: fine ? 4 : 3, roll: fine ? 6 : 4 }
  );
  // Same frame change as toScene().
  geometry.rotateX(-Math.PI / 2);
  geometry.scale(SCALE, SCALE, SCALE);
  return geometry;
}

/**
 * The arm that carries a base. One piece runs from inside the plate, through the
 * sugar position, towards the centre line of the strand. Its last part is a
 * moulded fillet: it curves outwards until it lies flush on the strand's own
 * surface, so the two share one normal where they meet and no edge is seen.
 * In the frame of its own base pair it is the same part for both strands.
 */
function armGeometry(along: number, around: number) {
  // Everything here is in ångströms in the base-pair frame (z = helix axis).
  const strand = (n: number, out = new THREE.Vector3()) =>
    out.set(
      Math.cos(P_ANGLE + n * TWIST) * P_RADIUS,
      Math.sin(P_ANGLE + n * TWIST) * P_RADIUS,
      n * RISE - P_OFFSET
    );
  const seat = P_OFFSET / RISE;
  const perPair = Math.hypot(P_RADIUS * TWIST, RISE);
  const root = strand(seat);
  const outward = root.clone().normalize();
  const ahead = strand(seat + 0.01).sub(root).normalize();
  const across = new THREE.Vector3().crossVectors(ahead, outward).normalize();

  const path = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-0.75, 4.12, 0),
    new THREE.Vector3(-2.3, 5.05, 0),
    root.clone().addScaledVector(outward, -3),
    root.clone().addScaledVector(outward, -STRAND_DEPTH - FILLET)
  );
  /** The strand's inner face, `x` across and `y` along it from the seat. */
  const radial = new THREE.Vector3();
  const face = (x: number, y: number, out: THREE.Vector3) => {
    strand(seat + y / perPair, out);
    radial.set(out.x, out.y, 0).normalize();
    const lift = Math.sqrt(Math.max(0, 1 - (x / STRAND_WIDTH) ** 2));
    return out.addScaledVector(across, x).addScaledVector(radial, -STRAND_DEPTH * lift);
  };

  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const spoke = new THREE.Vector3();
  const at = new THREE.Vector3();
  const foot = new THREE.Vector3();
  const hem = new THREE.Vector3();
  const wall = 0.55; // share of the rings spent before the fillet
  const ring = (t: number, a: number, r: number, out: THREE.Vector3) => {
    path.getPoint(t, at);
    path.getTangent(t, tangent);
    side.set(-tangent.y, tangent.x, 0);
    spoke.copy(side).multiplyScalar(Math.cos(a)).setZ(Math.sin(a));
    return out.copy(at).addScaledVector(spoke, r);
  };
  const geometry = tubeSurface(
    (u, v, out) => {
      const a = v * Math.PI * 2;
      if (u <= wall) {
        const t = u / wall;
        return ring(t, a, ARM * Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - t / 0.12) ** 2)), out);
      }
      const t = (u - wall) / (1 - wall);
      ring(1, a, ARM, out);
      const x = spoke.dot(across);
      const y = spoke.dot(ahead);
      face(x * ARM, y * ARM, foot);
      // Wider along the strand than across it, as a moulded part would be.
      const spread = ARM + FILLET * (0.85 + 0.35 * y * y);
      face(x * spread, y * spread, hem);
      return out
        .multiplyScalar((1 - t) ** 2)
        .addScaledVector(foot, 2 * t * (1 - t))
        .addScaledVector(hem, t * t)
        .addScaledVector(outward, 0.012 * t);
    },
    // Past the wall the surface faces away from the middle of the strand.
    (u, out) => (u <= wall ? path.getPoint(u / wall, out) : out.copy(root)),
    along,
    around,
    [1.2, 0.6]
  );
  geometry.rotateX(-Math.PI / 2);
  geometry.scale(SCALE, SCALE, SCALE);
  return geometry;
}

/**
 * The molecule is drawn opaque, so depth sorting is exact, and only its final
 * coverage is scaled. Its tone is decided per pixel from the page behind it, so
 * one object can be lit for night and for day at the same moment.
 */
function applyPageTone(
  material: THREE.Material,
  uniforms: DnaUniforms,
  halfLength: number,
  glow: number
) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, { uGlow: { value: glow } });
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        varying float vAxis;
        varying float vAlong;
`
      )
      .replace(
        "#include <project_vertex>",
        `vec4 dnaPos = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          dnaPos = instanceMatrix * dnaPos;
        #endif
        vAxis = length(dnaPos.xz) / ${(P_RADIUS * SCALE).toFixed(4)};
        vAlong = dnaPos.y / ${halfLength.toFixed(4)};
        #include <project_vertex>`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying float vAxis;
        varying float vAlong;
        uniform vec4 uNight[${MAX_BANDS}];
        uniform vec4 uWindow[${MAX_BANDS}];
        uniform vec4 uClear[${MAX_CLEAR}];
        uniform int uClearCount;
        uniform vec2 uCover;
        uniform float uGlow, uWave;
        uniform float uFeather, uRecede, uIntro, uAxisDepth, uDepthRange;
        float band(vec4 b, float y) {
          return smoothstep(b.x, b.y, y) * (1.0 - smoothstep(b.z, b.w, y));
        }`
      )
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        float night = 0.0;
        float open = 0.0;
        for (int i = 0; i < ${MAX_BANDS}; i++) {
          night = max(night, band(uNight[i], gl_FragCoord.y));
          open = max(open, band(uWindow[i], gl_FragCoord.y));
        }
        // Ambient occlusion: the stacked bases sit in the shade of the backbone.
        float ao = mix(0.66, 1.0, smoothstep(0.05, 0.9, vAxis));
        // Aerial perspective: the far strand recedes into the page.
        float far = smoothstep(-uDepthRange, uDepthRange, vViewPosition.z - uAxisDepth);
        float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
        vec3 lit = gl_FragColor.rgb * ao;
        lit = mix(vec3(dot(lit, vec3(0.3, 0.59, 0.11))), lit, 0.86);
        vec3 onNight = mix(lit, lit * vec3(0.38, 0.44, 0.54) + vec3(0.016, 0.03, 0.055), far * 0.9)
          + vec3(0.26, 0.35, 0.52) * rim * (1.0 - far) * 0.16;
        // Energy passes along the ladder: the bonds give off light at night.
        float wave = vAlong - uWave;
        wave = exp(-wave * wave * 26.0);
        onNight += vec3(0.22, 0.42, 0.86) * wave * uGlow * (1.0 - 0.5 * far);
        vec3 onDay = mix(lit * vec3(1.0, 1.02, 1.06), vec3(0.76, 0.81, 0.89), far * 0.34)
          * (1.0 - rim * 0.22);
        float cover = mix(mix(uCover.x, uCover.y, night), 1.0, open);
        // Behind copy it recedes into the page. The falloff is wide and has no
        // edge of its own, so nothing is drawn around the words.
        float near = 1.0;
        for (int i = 0; i < ${MAX_CLEAR}; i++) {
          if (i >= uClearCount) break;
          vec2 outside = max(max(uClear[i].xy - gl_FragCoord.xy, gl_FragCoord.xy - uClear[i].zw), 0.0);
          near *= smoothstep(-0.12, 1.0, length(outside) / uFeather);
        }
        cover *= mix(uRecede, 1.0, near);
        // When the page opens, light travels softly along it.
        float built = smoothstep(0.0, 1.0, uIntro * 2.0 - 0.5 - vAlong * 0.5);
        float alpha = cover * built;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(mix(onDay, onNight, night), 1.0) * alpha;`
      );
  };
  material.customProgramCacheKey = () => `kalar-dna-${material.type}-${halfLength.toFixed(2)}`;
}

export interface DnaQuality {
  basePairs: number;
  /** Segments around a node, around and along a strand, and along an arm. */
  node: number;
  strandSides: number;
  strandSteps: number;
  arm: [number, number];
  shadows: boolean;
  dust: number;
}

export const DNA_QUALITY: Record<"high" | "low", DnaQuality> = {
  high: { basePairs: 44, node: 14, strandSides: 32, strandSteps: 12, arm: [20, 14], shadows: true, dust: 380 },
  low: { basePairs: 44, node: 10, strandSides: 20, strandSteps: 10, arm: [16, 10], shadows: false, dust: 140 },
};

/** Size of the finished molecule in scene units, for framing it. */
export const DNA_SIZE = {
  length: (DNA_QUALITY.high.basePairs * RISE + 2 * P_OFFSET) * SCALE,
  radius: (P_RADIUS + STRAND_DEPTH) * SCALE,
};

const emptyBands = () =>
  Array.from({ length: MAX_BANDS }, () => new THREE.Vector4(-2, -1, -2, -1));

type Stick = { a: THREE.Vector3; b: THREE.Vector3; r: number; c: THREE.Color };

export class DnaModel {
  readonly root = new THREE.Group();
  readonly uniforms: DnaUniforms = {
    uNight: { value: emptyBands() },
    uWindow: { value: emptyBands() },
    uClear: {
      value: Array.from({ length: MAX_CLEAR }, () => new THREE.Vector4(-1e5, -1e5, -1e5, -1e5)),
    },
    uClearCount: { value: 0 },
    uFeather: { value: 160 },
    uRecede: { value: 0.14 },
    uCover: { value: new THREE.Vector2(1, 1) },
    uIntro: { value: 0 },
    uWave: { value: 0 },
    uScreen: { value: new THREE.Vector2(1, 1) },
    uPixels: { value: 1000 },
    uAxisDepth: { value: 10 },
    uDepthRange: { value: 1.6 },
  };
  private disposables: { dispose(): void }[] = [];

  private dust: { points: THREE.Points; bonds: number; all: number } | null = null;

  constructor(private q: DnaQuality) {}

  /** Makes the parts one by one, pausing at every `yield`, see `slices.ts`. */
  *build(): Generator<void, void> {
    const { q } = this;
    const half = (q.basePairs - 1) / 2;
    const halfLength = (half + 0.5) * RISE * SCALE;
    const letters = Object.keys(BASES) as (keyof typeof BASES)[];
    const spheres: { p: THREE.Vector3; r: number; c: THREE.Color }[] = [];
    const sticks: Stick[] = [];
    const plates: Record<string, THREE.Matrix4[]> = { A: [], T: [], G: [], C: [] };
    const arms: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    const axis = new THREE.Vector3(0, 1, 0);
    const bonds: THREE.Vector3[] = [];

    for (let i = 0; i < q.basePairs; i++) {
      const n = i - half;
      const letter = SEQUENCE[i % SEQUENCE.length] as keyof typeof BASES;
      const cos = Math.cos(n * TWIST);
      const sin = Math.sin(n * TWIST);
      const place = (x: number, y: number) =>
        toScene(x * cos - y * sin, x * sin + y * cos, n * RISE);

      const strands = ([1, -1] as const).map((strand) => {
        const name = strand === 1 ? letter : PAIR[letter];
        const base = BASES[name];
        const c = BASE_COLOR[name];
        const pts = base.atoms.map(([, x, y]) => place(x, y * strand));

        // The partner strand runs the other way, so its base is turned over.
        const m = new THREE.Matrix4().makeRotationAxis(axis, n * TWIST);
        if (strand === -1) m.multiply(new THREE.Matrix4().makeRotationX(Math.PI));
        m.setPosition(0, n * RISE * SCALE, 0);
        plates[name].push(m);
        arms.push({ m, c: strand === 1 ? COLORS.ivory : COLORS.cobalt });

        // Groups outside the rings are nodes on rods. Each rod starts inside the
        // plate and ends at the centre of its node, so both joints are closed.
        // Atom 0 is the sugar position, which the arm passes through.
        const inRing = new Set(RINGS[name]);
        base.atoms.forEach((_, k) => {
          if (k && !inRing.has(k)) spheres.push({ p: pts[k], r: NODE, c });
        });
        base.bonds.forEach(([a, b]) => {
          if (a && b && (!inRing.has(a) || !inRing.has(b)))
            sticks.push({ a: pts[a], b: pts[b], r: ROD, c });
        });
        return pts;
      });

      H_BONDS[letter].forEach(([a, b]) =>
        sticks.push({ a: strands[0][a], b: strands[1][b], r: BRIDGE, c: COLORS.bridge })
      );
      const [a, b] = H_BONDS[letter][0];
      bonds.push(strands[0][a].clone().lerp(strands[1][b], 0.5));
    }

    // Satin, never gloss. The bases are the most matt, the strands the least.
    const surface = yield* surfaceTextures();
    yield;
    Object.values(surface).forEach((texture) => this.track(texture));
    const finish = (
      roughness: number,
      grain: number,
      glow: number,
      extra: THREE.MeshStandardMaterialParameters = {}
    ) => {
      const parameters = {
        roughness,
        roughnessMap: surface.roughnessMap,
        normalMap: surface.normalMap,
        normalScale: new THREE.Vector2(grain, grain),
      };
      const material = this.track(new THREE.MeshStandardMaterial({ ...parameters, ...extra }));
      applyPageTone(material, this.uniforms, halfLength, glow);
      return material;
    };
    const eggshell = finish(0.74, 0.12, 0.16);
    const node = finish(0.6, 0.05, 0.85);
    const arm = finish(0.6, 0.09, 0.1);

    const m = new THREE.Matrix4();
    const quat = new THREE.Quaternion();
    const size = new THREE.Vector3();

    letters.forEach((letter) => {
      const mesh = this.instanced(
        this.track(plateGeometry(letter, q.shadows)),
        eggshell,
        plates[letter].length,
        q,
        true
      );
      plates[letter].forEach((matrix, i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, BASE_COLOR[letter]);
      });
    });
    yield;

    const armMesh = this.instanced(this.track(armGeometry(...q.arm)), arm, arms.length, q, true);
    arms.forEach((a, i) => {
      armMesh.setMatrixAt(i, a.m);
      armMesh.setColorAt(i, a.c);
    });
    yield;

    const nodeMesh = this.instanced(
      this.track(new THREE.SphereGeometry(1, q.node, Math.ceil(q.node * 0.6))),
      node,
      spheres.length,
      q
    );
    spheres.forEach((s, i) => {
      nodeMesh.setMatrixAt(i, m.compose(s.p, quat.identity(), size.setScalar(s.r * SCALE)));
      nodeMesh.setColorAt(i, s.c);
    });

    const rodMesh = this.instanced(
      this.track(new THREE.CylinderGeometry(1, 1, 1, Math.max(10, q.node / 2), 1, true)),
      node,
      sticks.length,
      q
    );
    sticks.forEach((s, i) => {
      const dir = s.b.clone().sub(s.a);
      const len = dir.length();
      quat.setFromUnitVectors(axis, dir.divideScalar(len));
      m.compose(
        s.a.clone().add(s.b).multiplyScalar(0.5),
        quat,
        size.set(s.r * SCALE, len, s.r * SCALE)
      );
      rodMesh.setMatrixAt(i, m);
      rodMesh.setColorAt(i, s.c);
    });

    for (const strand of [1, -1] as const) {
      yield;
      const mesh = new THREE.Mesh(
        this.track(strandGeometry(strand, half, q.strandSteps, q.strandSides)),
        finish(strand === 1 ? 0.56 : 0.42, 0.55, 0.05, {
          normalMap: surface.fibreMap,
          color: strand === 1 ? COLORS.ivory : COLORS.cobalt,
        })
      );
      // Drawn first: the strands hide much of what lies behind them.
      mesh.renderOrder = -1;
      this.add(mesh, q);
    }
    yield;

    const points = particles(this.uniforms, bonds, q.dust, halfLength);
    this.dust = { points, bonds: bonds.length, all: q.dust };
    [lightShaft(this.uniforms), points].forEach((o) => {
      this.track(o.geometry);
      this.track(o.material);
      this.root.add(o);
    });
  }

  /** Draws only a share of the dust. The glow of the bonds always stays. */
  setDust(share: number) {
    const { points, bonds, all } = this.dust!;
    points.geometry.setDrawRange(0, bonds + Math.round(all * share));
  }

  private track<T extends { dispose(): void }>(resource: T): T {
    this.disposables.push(resource);
    return resource;
  }

  private instanced(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    count: number,
    q: DnaQuality,
    casts = false
  ) {
    const mesh = this.track(new THREE.InstancedMesh(geometry, material, count));
    this.add(mesh, q);
    // Nodes and rods receive shadows, but are too fine for theirs to be seen.
    mesh.castShadow = q.shadows && casts;
    return mesh;
  }

  private add(mesh: THREE.Mesh, q: DnaQuality) {
    mesh.castShadow = mesh.receiveShadow = q.shadows;
    // Instances share one bounding sphere, so per-mesh culling never pays off.
    mesh.frustumCulled = false;
    this.root.add(mesh);
  }

  dispose() {
    this.disposables.forEach((d) => d.dispose());
  }
}
