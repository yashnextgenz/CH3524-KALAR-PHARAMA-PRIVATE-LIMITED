import * as THREE from "three";

/**
 * Modelling tools for the molecule. Every part is one closed, indexed surface
 * with exact normals, so nothing is flat-shaded, open-ended or seamed.
 */

type Surface = (u: number, v: number, out: THREE.Vector3) => THREE.Vector3;

/**
 * A closed tube described by a function: `u` runs along it, `v` around it.
 * Normals come from the surface itself, not from averaging its triangles.
 */
export function tubeSurface(
  surface: Surface,
  centre: (u: number, out: THREE.Vector3) => THREE.Vector3,
  along: number,
  around: number,
  uvScale: [number, number] = [1, 1]
) {
  const cols = around + 1;
  const position = new Float32Array((along + 1) * cols * 3);
  const normal = new Float32Array((along + 1) * cols * 3);
  const uv = new Float32Array((along + 1) * cols * 2);
  const index: number[] = [];
  const p = new THREE.Vector3();
  const c = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const n = new THREE.Vector3();
  const e = 1e-4;

  for (let i = 0; i <= along; i++) {
    const u = i / along;
    // Differences are taken just inside the ends, where the rings close.
    const w = THREE.MathUtils.clamp(u, 2 * e, 1 - 2 * e);
    centre(w, c);
    for (let k = 0; k <= around; k++) {
      const v = (k % around) / around;
      surface(u, v, p);
      surface(w + e, v, a).sub(surface(w - e, v, n));
      surface(w, v + e, b).sub(surface(w, v - e, n));
      n.crossVectors(a, b).normalize();
      surface(w, v, a).sub(c);
      if (n.dot(a) < 0) n.negate();
      const at = i * cols + k;
      p.toArray(position, at * 3);
      n.toArray(normal, at * 3);
      uv.set([u * uvScale[0], (k / around) * uvScale[1]], at * 2);
      if (i < along && k < around)
        index.push(at, at + 1, at + cols, at + 1, at + 1 + cols, at + cols);
    }
  }
  return finish(position, normal, uv, index);
}

/** Outline of a polygon with every corner rounded, and its outward normals. */
function roundedOutline(points: THREE.Vector2[], radius: number, steps: number) {
  const ring = THREE.ShapeUtils.isClockWise(points) ? [...points].reverse() : points;
  const position: THREE.Vector2[] = [];
  const normal: THREE.Vector2[] = [];
  ring.forEach((corner, i) => {
    const before = ring[(i + ring.length - 1) % ring.length];
    const after = ring[(i + 1) % ring.length];
    const start = corner.clone().lerp(before, Math.min(radius / corner.distanceTo(before), 0.5));
    const end = corner.clone().lerp(after, Math.min(radius / corner.distanceTo(after), 0.5));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const p = start.clone().multiplyScalar((1 - t) ** 2)
        .addScaledVector(corner, 2 * t * (1 - t))
        .addScaledVector(end, t * t);
      const d = corner.clone().sub(start).multiplyScalar(1 - t)
        .addScaledVector(end.clone().sub(corner), t)
        .normalize();
      if (position.length && position[position.length - 1].distanceTo(p) < 1e-4) continue;
      position.push(p);
      normal.push(new THREE.Vector2(d.y, -d.x));
    }
  });
  if (position[0].distanceTo(position[position.length - 1]) < 1e-4) {
    position.pop();
    normal.pop();
  }
  return { position, normal };
}

/**
 * A pebble-like plate: a rounded outline with a fully rolled edge that runs
 * into the flat faces without a crease. Lies in the xy plane.
 */
export function pebbleGeometry(
  points: THREE.Vector2[],
  { corner, half, steps, roll }: { corner: number; half: number; steps: number; roll: number }
) {
  const outline = roundedOutline(points, corner, steps);
  const count = outline.position.length;
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let j = 0; j <= roll; j++) {
    const a = Math.PI * (0.5 - j / roll);
    outline.position.forEach((p, i) => {
      const n = outline.normal[i];
      const out = Math.cos(a);
      const x = p.x + n.x * half * out;
      const y = p.y + n.y * half * out;
      position.push(x, y, Math.sin(a) * half);
      normal.push(n.x * out, n.y * out, Math.sin(a));
      uv.push(x * 0.2, y * 0.2);
      if (j < roll) {
        const at = j * count + i;
        const next = j * count + ((i + 1) % count);
        index.push(at, at + count, next, next, at + count, next + count);
      }
    });
  }
  const last = roll * count;
  THREE.ShapeUtils.triangulateShape(outline.position, []).forEach(([a, b, c]) => {
    index.push(a, b, c, last + a, last + c, last + b);
  });
  return finish(
    new Float32Array(position),
    new Float32Array(normal),
    new Float32Array(uv),
    index
  );
}

/** Builds the mesh, turning any triangle that faces against its own normals. */
function finish(
  position: Float32Array,
  normal: Float32Array,
  uv: Float32Array,
  index: number[]
) {
  const at = (from: Float32Array, i: number, out: THREE.Vector3) => out.fromArray(from, i * 3);
  const [a, b, c, n, m] = Array.from({ length: 5 }, () => new THREE.Vector3());
  for (let t = 0; t < index.length; t += 3) {
    const [i, j, k] = [index[t], index[t + 1], index[t + 2]];
    at(position, i, a);
    n.crossVectors(at(position, j, b).sub(a), at(position, k, c).sub(a));
    m.copy(at(normal, i, b)).add(at(normal, j, c));
    if (n.dot(m.add(at(normal, k, c))) < 0) {
      index[t + 1] = k;
      index[t + 2] = j;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}
