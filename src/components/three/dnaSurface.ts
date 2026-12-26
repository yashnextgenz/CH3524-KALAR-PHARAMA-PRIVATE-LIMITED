import * as THREE from "three";

const SIZE = 256;

/** Tileable value noise, with its own number of cells in each direction. */
function noise(seed: number, periodU: number, periodV = periodU) {
  const hash = (x: number, y: number) => {
    const n = Math.sin((x % periodU) * 127.1 + (y % periodV) * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  // Each corner of the lattice is worked out once, not once per texel.
  const cells = new Float64Array(periodU * periodV);
  for (let y = 0; y < periodV; y++)
    for (let x = 0; x < periodU; x++) cells[y * periodU + x] = hash(x, y);
  const cell = (x: number, y: number) => cells[(y % periodV) * periodU + (x % periodU)];
  const ease = (t: number) => t * t * (3 - 2 * t);
  return (u: number, v: number) => {
    const x = u * periodU;
    const y = v * periodV;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = ease(x - x0);
    const fy = ease(y - y0);
    return THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(cell(x0, y0), cell(x0 + 1, y0), fx),
      THREE.MathUtils.lerp(cell(x0, y0 + 1), cell(x0 + 1, y0 + 1), fx),
      fy
    );
  };
}

/** A normal map from a height field over the unit square. */
function relief(height: (u: number, v: number) => number) {
  const h = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) h[y * SIZE + x] = height(x / SIZE, y / SIZE);
  const at = (x: number, y: number) => h[((y + SIZE) % SIZE) * SIZE + ((x + SIZE) % SIZE)];
  const normal = new Uint8Array(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const dx = at(x - 1, y) - at(x + 1, y);
      const dy = at(x, y - 1) - at(x, y + 1);
      const s = 127.5 / Math.sqrt(dx * dx + dy * dy + 1);
      const i = (y * SIZE + x) * 4;
      normal[i] = dx * s + 127.5;
      normal[i + 1] = dy * s + 127.5;
      normal[i + 2] = s + 127.5;
      normal[i + 3] = 255;
    }
  return { data: normal, at };
}

type Pixels = Uint8Array<ArrayBuffer>;
/** Kept for the next visit to the page: working them out is the slow part. */
let pixels: { normal: Pixels; fibre: Pixels; rough: Pixels } | null = null;

function texture(data: Uint8Array<ArrayBuffer>) {
  const t = new THREE.DataTexture(data, SIZE, SIZE);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

export type SurfaceTextures = Record<"normalMap" | "fibreMap" | "roughnessMap", THREE.DataTexture>;

/**
 * Procedural surfaces. Bases and arms have an even, very fine grain that only
 * softens the highlight. The strands have long, shallow fibres running with the
 * curve, which show close up and vanish at a distance.
 *
 * Pauses at every `yield`, see `slices.ts`.
 */
export function* surfaceTextures(): Generator<void, SurfaceTextures> {
  if (!pixels) pixels = yield* paintSurfaces();
  return {
    normalMap: texture(pixels.normal),
    fibreMap: texture(pixels.fibre),
    roughnessMap: texture(pixels.rough),
  };
}

function* paintSurfaces(): Generator<void, NonNullable<typeof pixels>> {
  const fine = noise(1, 128);
  const broad = noise(2, 40);
  const grain = relief((u, v) => fine(u, v) * 0.65 + broad(u, v) * 0.35);
  yield;
  const rough = new Uint8Array(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const matt = 255 * (0.86 + 0.14 * grain.at(x, y));
      const i = (y * SIZE + x) * 4;
      rough[i] = rough[i + 1] = rough[i + 2] = matt;
      rough[i + 3] = 255;
    }
  yield;

  // Stretched along u, the direction of the strand.
  const thread = noise(5, 5, 72);
  const bundle = noise(6, 3, 22);
  const fibre = relief((u, v) => thread(u, v) * 0.4 + bundle(u, v) * 0.6);
  return { normal: grain.data, fibre: fibre.data, rough };
}
