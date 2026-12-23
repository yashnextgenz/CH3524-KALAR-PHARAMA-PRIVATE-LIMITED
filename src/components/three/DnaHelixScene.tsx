"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import * as THREE from "three";

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface HelixProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

function DnaHelixMesh({ scrollProgressRef }: HelixProps) {
  const groupRef = useRef<THREE.Group>(null);
  const materialsRef = useRef<THREE.Material[]>([]);

  const { rungs, tubeGeoA, tubeGeoB } = useMemo(() => {
    const count = 22;
    const height = 6.2;
    const radius = 1.18;
    const turns = 2.1;

    const pairs: {
      posA: THREE.Vector3;
      posB: THREE.Vector3;
      mid: THREE.Vector3;
      quat: THREE.Quaternion;
      len: number;
      index: number;
    }[] = [];

    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = (t - 0.5) * height;
      const angle = t * Math.PI * 2 * turns;

      const posA = new THREE.Vector3(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
      );
      const posB = new THREE.Vector3(
        Math.cos(angle + Math.PI) * radius,
        y,
        Math.sin(angle + Math.PI) * radius
      );

      ptsA.push(posA);
      ptsB.push(posB);

      const mid = posA.clone().add(posB).multiplyScalar(0.5);
      const dir = posB.clone().sub(posA);
      const len = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir.normalize()
      );

      pairs.push({ posA, posB, mid, quat, len, index: i });
    }

    const curveA = new THREE.CatmullRomCurve3(ptsA);
    const curveB = new THREE.CatmullRomCurve3(ptsB);

    return {
      rungs: pairs,
      tubeGeoA: new THREE.TubeGeometry(curveA, 96, 0.042, 12, false),
      tubeGeoB: new THREE.TubeGeometry(curveB, 96, 0.042, 12, false),
    };
  }, []);

  useEffect(() => {
    if (groupRef.current) {
      const mats: THREE.Material[] = [];
      groupRef.current.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material) {
          const mat = obj.material as THREE.Material;
          mat.transparent = true;
          mats.push(mat);
        }
      });
      materialsRef.current = mats;
    }
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    const p = scrollProgressRef.current; // 0 (hero top) -> 1 (page bottom)

    // Full opacity (1.0) in Hero, softly fading to subtle watermark (0.14) across sections below
    const heroMix = THREE.MathUtils.clamp(1 - p / 0.12, 0, 1);
    const targetOpacity = THREE.MathUtils.lerp(0.14, 1.0, heroMix);

    for (const mat of materialsRef.current) {
      mat.opacity = targetOpacity;
    }

    // Responsive framing based on viewport width (supports mobile through 4K ultra-wide)
    const isMobileViewport = state.viewport.width < 5.5;
    const baseHeroX = isMobileViewport
      ? 0.65
      : Math.min(2.75, Math.max(2.15, state.viewport.width * 0.24));
    const targetScale = isMobileViewport ? 0.68 : state.viewport.width > 9 ? 1.48 : 1.38;

    // Motion choreography: Hero right-side -> gentle full-page architectural drift
    const targetRotY = t * 0.16 + p * Math.PI * 6 + state.pointer.x * 0.18;
    const targetRotZ =
      heroMix * -0.24 + (1 - heroMix) * (Math.sin(p * Math.PI * 2) * 0.22 - 0.15);
    const targetRotX =
      heroMix * 0.08 +
      (1 - heroMix) * (Math.cos(p * Math.PI * 2) * 0.12) -
      state.pointer.y * 0.1;
    const targetX =
      heroMix * baseHeroX +
      (1 - heroMix) *
        (isMobileViewport ? Math.sin(p * Math.PI * 2) * 0.35 + 0.45 : Math.sin(p * Math.PI * 2) * 1.15 + 0.85);
    const targetY =
      heroMix * (isMobileViewport ? 0.85 : -0.18) + (1 - heroMix) * -0.08;

    const currentScale = groupRef.current.scale.x;
    const nextScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.08);
    groupRef.current.scale.setScalar(nextScale);

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      0.06
    );
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      targetRotZ,
      0.06
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      0.06
    );
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      0.06
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      0.06
    );
  });

  return (
    <Float speed={1.15} rotationIntensity={0.06} floatIntensity={0.2}>
      <group ref={groupRef} position={[2.25, -0.18, 0]} scale={1.38}>
        <mesh geometry={tubeGeoA}>
          <meshStandardMaterial
            color="#E7E6E0"
            metalness={0.82}
            roughness={0.22}
          />
        </mesh>
        <mesh geometry={tubeGeoB}>
          <meshStandardMaterial
            color="#A4B2A0"
            metalness={0.75}
            roughness={0.28}
          />
        </mesh>
        {rungs.map((r) => (
          <group key={r.index}>
            <mesh position={r.mid} quaternion={r.quat}>
              <cylinderGeometry args={[0.014, 0.014, r.len, 8]} />
              <meshStandardMaterial
                color="#D6D4CC"
                metalness={0.7}
                roughness={0.3}
              />
            </mesh>
            <mesh position={r.posA}>
              <sphereGeometry args={[0.095, 20, 20]} />
              <meshPhysicalMaterial
                color={r.index % 2 === 0 ? "#3158A5" : "#F5F3ED"}
                roughness={0.18}
                metalness={0.25}
                clearcoat={0.8}
                clearcoatRoughness={0.12}
              />
            </mesh>
            <mesh position={r.posB}>
              <sphereGeometry args={[0.095, 20, 20]} />
              <meshPhysicalMaterial
                color={r.index % 2 === 0 ? "#192B45" : "#A4B2A0"}
                roughness={0.18}
                metalness={0.25}
                clearcoat={0.8}
                clearcoatRoughness={0.12}
              />
            </mesh>
          </group>
        ))}
      </group>
    </Float>
  );
}

export default function DnaHelixScene({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const [canRender3D, setCanRender3D] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setCanRender3D(false);
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      setCanRender3D(Boolean(gl));
    } catch {
      setCanRender3D(false);
    }
  }, []);

  if (!canRender3D) {
    return null;
  }

  return (
    <CanvasErrorBoundary fallback={null}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 7.6], fov: 46 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[6, 8, 5]} intensity={1.8} color="#FFFDF9" />
        <directionalLight position={[-5, -4, 3]} intensity={0.9} color="#3158A5" />
        <Environment preset="studio" />
        <DnaHelixMesh scrollProgressRef={scrollProgressRef} />
      </Canvas>
    </CanvasErrorBoundary>
  );
}
