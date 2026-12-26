import * as THREE from "three";
import { MAX_BANDS, MAX_CLEAR, type DnaUniforms } from "./dnaUniforms";

/**
 * What surrounds the molecule: a soft shaft of studio light, fine particles that
 * give the space depth, and the glow of the energised bonds. All of it stands
 * still in the scene and is read through the camera, so nothing moves by itself.
 */
const NIGHT = `
  uniform vec4 uNight[${MAX_BANDS}];
  float nightAt(float y) {
    float n = 0.0;
    for (int i = 0; i < ${MAX_BANDS}; i++)
      n = max(n, smoothstep(uNight[i].x, uNight[i].y, y) * (1.0 - smoothstep(uNight[i].z, uNight[i].w, y)));
    return n;
  }`;

/** Repeatable, so every visit shows the same space. */
function random(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Light is added to the page behind the canvas: colour without coverage. */
const ADDED = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

export function lightShaft(uniforms: DnaUniforms) {
  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    ...ADDED,
    depthTest: false,
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uIntro, uWave;
      ${NIGHT}
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        // A soft box high on the right; the beam widens and thins as it falls.
        vec2 from = vec2(0.86, 1.12);
        vec2 d = vUv - from;
        float reach = length(d);
        float angle = atan(d.x, -d.y) + 0.62;
        float beam = exp(-angle * angle * 7.0) * exp(-reach * 1.35);
        // Slight streaks across it, as in air that is not quite empty.
        beam *= 0.86 + 0.14 * sin(angle * 38.0 + uWave * 2.0) * sin(angle * 17.0 - 1.3);
        float light = beam * nightAt(gl_FragCoord.y) * smoothstep(0.1, 1.0, uIntro) * 0.34;
        light += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.001, light);
        gl_FragColor = vec4(vec3(0.42, 0.56, 0.86) * light, 0.0);
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "Light shaft";
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}

/** `glow` marks bond centres; the others are dust in the space around. */
export function particles(
  uniforms: DnaUniforms,
  bonds: THREE.Vector3[],
  dust: number,
  halfLength: number
) {
  const next = random(977);
  const position: number[] = [];
  const kind: number[] = [];
  const size: number[] = [];
  bonds.forEach((p) => {
    position.push(p.x, p.y, p.z);
    kind.push(1);
    size.push(0.62);
  });
  for (let i = 0; i < dust; i++) {
    const angle = next() * Math.PI * 2;
    const r = 1.7 + next() ** 0.8 * 6.5;
    position.push(Math.cos(angle) * r, (next() * 2 - 1) * halfLength * 1.05, Math.sin(angle) * r);
    kind.push(0);
    size.push(0.018 + next() ** 3 * 0.05);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("aKind", new THREE.Float32BufferAttribute(kind, 1));
  geometry.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1));
  const material = new THREE.ShaderMaterial({
    ...ADDED,
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    vertexShader: `
      attribute float aKind, aSize;
      uniform float uWave, uAxisDepth, uPixels, uFeather;
      uniform vec4 uClear[${MAX_CLEAR}];
      uniform int uClearCount;
      uniform vec2 uScreen;
      varying float vKind, vLight;
      void main() {
        vec4 eye = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * eye;
        float depth = max(-eye.z, 0.01);
        // Out of focus away from the subject: larger, and as much fainter.
        float blur = aKind > 0.5 ? 0.0 : abs(depth - uAxisDepth) / uAxisDepth * 0.05;
        float world = aSize + blur;
        gl_PointSize = clamp(world * uPixels / depth, 1.0, 220.0);
        float along = position.y / ${halfLength.toFixed(4)} - uWave;
        float wave = exp(-along * along * 26.0);
        vKind = aKind;
        vLight = aKind > 0.5
          ? wave * 0.34
          : 0.62 * pow(aSize / world, 1.55) * smoothstep(0.6, 2.4, depth);
        // No specks among the words.
        vec2 at = (gl_Position.xy / gl_Position.w * 0.5 + 0.5) * uScreen;
        for (int i = 0; i < ${MAX_CLEAR}; i++) {
          if (i >= uClearCount) break;
          vec2 outside = max(max(uClear[i].xy - at, at - uClear[i].zw), 0.0);
          vLight *= smoothstep(0.1, 0.7, length(outside) / uFeather);
        }
      }`,
    fragmentShader: `
      varying float vKind, vLight;
      uniform float uIntro;
      uniform vec2 uCover;
      ${NIGHT}
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float disc = vKind > 0.5 ? pow(max(0.0, 1.0 - r), 2.6) : 1.0 - smoothstep(0.55, 1.0, r);
        float light = disc * vLight * nightAt(gl_FragCoord.y) * uCover.y * uIntro;
        if (light < 0.002) discard;
        gl_FragColor = vec4(mix(vec3(0.72, 0.8, 0.95), vec3(0.42, 0.64, 1.0), vKind) * light, 0.0);
      }`,
  });
  const points = new THREE.Points(geometry, material);
  points.name = "Particles";
  points.frustumCulled = false;
  points.renderOrder = 5;
  return points;
}
