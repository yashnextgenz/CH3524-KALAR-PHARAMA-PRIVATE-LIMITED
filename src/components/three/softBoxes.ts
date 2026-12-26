import * as THREE from "three";

/** A soft box: brightness, place, breadth and height, colour. All face the middle. */
const BOXES: [number, [number, number, number], [number, number], string][] = [
  [3.8, [0, 6, 1], [9, 5], "#fffaf2"],
  [4.2, [6, 1, 4], [1.3, 8], "#ffffff"],
  [1.9, [-6, 0, 2], [2, 8], "#c9d8f2"],
  [0.5, [0, -6, 0], [9, 9], "#8f9db3"],
];

/**
 * Blurs the room for every degree of gloss. The shaders for it take a graphics
 * driver up to a quarter of a second to build, and the page would stand still for
 * that. So a rehearsal first notes what will be drawn, those shaders are built in
 * the background, and only then is it done for real.
 */
async function blurred(renderer: THREE.WebGLRenderer, cube: THREE.WebGLCubeRenderTarget) {
  const parts = new Map<THREE.Material, THREE.Mesh>();
  const rehearsal = Object.create(renderer, {
    render: {
      value: (mesh: THREE.Mesh) => {
        const material = mesh.material as THREE.Material;
        if (material) parts.set(material, new THREE.Mesh(mesh.geometry, material));
      },
    },
  }) as THREE.WebGLRenderer;
  const planned = new THREE.PMREMGenerator(rehearsal);
  const camera = new THREE.PerspectiveCamera();
  let unused: { dispose(): void } | undefined;
  try {
    unused = planned.fromCubemap(cube.texture);
    // Shaders differ between the screen and a texture, and these go to a texture.
    renderer.setRenderTarget(cube);
    const built = [...parts.values()].map((mesh) => renderer.compileAsync(mesh, camera));
    renderer.setRenderTarget(null);
    await Promise.all(built);
  } catch {
    // Then they are built at the moment they are used, as they normally are.
    renderer.setRenderTarget(null);
  }
  const generator = new THREE.PMREMGenerator(renderer);
  const result = generator.fromCubemap(cube.texture);
  generator.dispose();
  planned.dispose();
  unused?.dispose();
  return result;
}

/** Soft-box reflections, drawn once on the GPU. Nothing is downloaded for them. */
export async function studioLight(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color("#454e5c");
  const plane = new THREE.PlaneGeometry(1, 1);
  const materials = BOXES.map(([brightness, at, [w, h], color]) => {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
    material.color.set(color).multiplyScalar(brightness);
    const box = new THREE.Mesh(plane, material);
    box.position.set(...at);
    box.scale.set(w, h, 1);
    box.lookAt(0, 0, 0);
    room.add(box);
    return material;
  });
  const cube = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType });
  const camera = new THREE.CubeCamera(0.1, 1000, cube);
  await renderer.compileAsync(room, new THREE.PerspectiveCamera()).catch(() => {});
  camera.update(renderer, room);
  plane.dispose();
  materials.forEach((m) => m.dispose());
  const studio = await blurred(renderer, cube);
  cube.dispose();
  return studio;
}
