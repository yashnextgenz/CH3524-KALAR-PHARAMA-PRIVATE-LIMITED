"use client";

import React from "react";
import { Environment, Lightformer } from "@react-three/drei";

/**
 * Soft-box reflections baked once on the GPU. Replaces drei's `studio` preset,
 * which downloaded a 1.6 MB HDR from a third-party host on every visit.
 */
export function StudioLight({ intensity = 0.7 }: { intensity?: number }) {
  return (
    <Environment frames={1} resolution={128} environmentIntensity={intensity}>
      <color attach="background" args={["#454e5c"]} />
      <Lightformer intensity={3.8} position={[0, 6, 1]} rotation-x={Math.PI / 2} scale={[9, 5, 1]} color="#fffaf2" />
      <Lightformer intensity={4.2} position={[6, 1, 4]} target={[0, 0, 0]} scale={[1.3, 8, 1]} color="#ffffff" />
      <Lightformer intensity={1.9} position={[-6, 0, 2]} target={[0, 0, 0]} scale={[2, 8, 1]} color="#c9d8f2" />
      <Lightformer intensity={0.5} position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[9, 9, 1]} color="#8f9db3" />
    </Environment>
  );
}
