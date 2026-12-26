import * as THREE from "three";

const SIZE = 256;

/** Tileable value noise, with its own number of cells in each direction. */
function noise(seed: number, periodU: number, periodV = periodU) {
  const hash = (x: number, y: number) => {
    const n = Math.sin((x % periodU) * 127.1 + (y % periodV) * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const ease = (t: number) => t * t * (3 - 2 * t);
  return (u: number, v: number) => {
    const x = u * periodU;
    const y = v * periodV;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = ease(x - x0);
    const fy = ease(y - y0);
    return THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(hash(x0, y0), hash(x0 + 1, y0), fx),
      THREE.MathUtils.lerp(hash(x0, y0 + 1), hash(x0 + 1, y0 + 1), fx),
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
  const n = new THREE.Vector3();
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      n.set(at(x - 1, y) - at(x + 1, y), at(x, y - 1) - at(x, y + 1), 1).normalize();
      normal.set(
        [(n.x * 0.5 + 0.5) * 255, (n.y * 0.5 + 0.5) * 255, (n.z * 0.5 + 0.5) * 255, 255],
        (y * SIZE + x) * 4
      );
    }
  return { map: texture(normal), at };
}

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

/**
 * Procedural surfaces. Bases and arms have an even, very fine grain that only
 * softens the highlight. The strands have long, shallow fibres running with the
 * curve, which show close up and vanish at a distance.
 */
export function surfaceTextures() {
  const fine = noise(1, 128);
  const broad = noise(2, 40);
  const grain = relief((u, v) => fine(u, v) * 0.65 + broad(u, v) * 0.35);
  const rough = new Uint8Array(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const matt = 255 * (0.86 + 0.14 * grain.at(x, y));
      rough.set([matt, matt, matt, 255], (y * SIZE + x) * 4);
    }

  // Stretched along u, the direction of the strand.
  const thread = noise(5, 5, 72);
  const bundle = noise(6, 3, 22);
  const fibre = relief((u, v) => thread(u, v) * 0.4 + bundle(u, v) * 0.6);
  return { normalMap: grain.map, fibreMap: fibre.map, roughnessMap: texture(rough) };
}
