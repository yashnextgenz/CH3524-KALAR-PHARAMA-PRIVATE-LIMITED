"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { REDUCED_MOTION, useMediaQuery, useWebGLSupport } from "@/lib/useMediaQuery";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { StudioLight } from "./StudioLight";

export type Pharma3DVariant =
  | "capsule"
  | "vial"
  | "dna"
  | "molecule"
  | "cross";

class MiniErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function CapsuleSculpture({ light }: { light: boolean }) {
  const topColor = light ? "#A4B2A0" : "#3158A5";
  const bottomColor = light ? "#F5F3ED" : "#192B45";
  return (
    <group rotation={[0.35, 0.2, -0.45]} scale={1.15}>
      {/* Upper Capsule Half */}
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.72, 32]} />
        <meshPhysicalMaterial color={topColor} roughness={0.14} metalness={0.18} clearcoat={0.9} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <sphereGeometry args={[0.42, 32, 20]} />
        <meshPhysicalMaterial color={topColor} roughness={0.14} metalness={0.18} clearcoat={0.9} />
      </mesh>

      {/* Lower Capsule Half */}
      <mesh position={[0, -0.36, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.72, 32]} />
        <meshPhysicalMaterial color={bottomColor} roughness={0.16} metalness={0.2} clearcoat={0.85} />
      </mesh>
      <mesh position={[0, -0.72, 0]}>
        <sphereGeometry args={[0.4, 32, 20]} />
        <meshPhysicalMaterial color={bottomColor} roughness={0.16} metalness={0.2} clearcoat={0.85} />
      </mesh>

      {/* Center Seam Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.425, 0.015, 12, 48]} />
        <meshStandardMaterial color="#E7E6E0" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

function VialSculpture({ light }: { light: boolean }) {
  const liquidColor = light ? "#A4B2A0" : "#3158A5";
  const capColor = light ? "#F5F3ED" : "#192B45";
  return (
    <group rotation={[0.18, 0, -0.18]} scale={1.1}>
      {/* Glass Vial Body */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.52, 0.52, 1.45, 32]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          roughness={0.06}
          metalness={0}
          transparent
          opacity={0.32}
          depthWrite={false}
          clearcoat={1}
        />
      </mesh>
      {/* Pharmaceutical Solution Inside */}
      <mesh position={[0, -0.38, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.88, 28]} />
        <meshPhysicalMaterial color={liquidColor} roughness={0.2} metalness={0.1} transparent opacity={0.85} />
      </mesh>
      {/* Vial Neck */}
      <mesh position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.26, 0.34, 0.25, 28]} />
        <meshStandardMaterial color="#E7E6E0" metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Crimp Cap */}
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.2, 28]} />
        <meshStandardMaterial color={capColor} metalness={0.65} roughness={0.28} />
      </mesh>
    </group>
  );
}

function MoleculeRingSculpture({ light }: { light: boolean }) {
  const bondColor = light ? "#E7E6E0" : "#181A1C";
  const nodeColor = light ? "#A4B2A0" : "#3158A5";
  const altNodeColor = light ? "#F5F3ED" : "#192B45";

  const vertices = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.88, Math.sin(a) * 0.88, (i % 2 === 0 ? 0.08 : -0.08)));
    }
    return pts;
  }, []);

  const bonds = useMemo(() => {
    return vertices.map((v1, i) => {
      const v2 = vertices[(i + 1) % 6];
      const mid = v1.clone().add(v2).multiplyScalar(0.5);
      const dir = v2.clone().sub(v1);
      const len = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir.normalize()
      );
      return { mid, quat, len };
    });
  }, [vertices]);

  return (
    <group rotation={[0.35, 0.25, 0]} scale={1.15}>
      {bonds.map((b, i) => (
        <mesh key={i} position={b.mid} quaternion={b.quat}>
          <cylinderGeometry args={[0.032, 0.032, b.len, 10]} />
          <meshStandardMaterial color={bondColor} metalness={0.75} roughness={0.25} />
        </mesh>
      ))}
      {vertices.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.16, 24, 24]} />
          <meshPhysicalMaterial
            color={i % 2 === 0 ? nodeColor : altNodeColor}
            roughness={0.18}
            metalness={0.25}
            clearcoat={0.85}
          />
        </mesh>
      ))}
      {/* Inner Benzene Ring */}
      <mesh>
        <torusGeometry args={[0.52, 0.022, 12, 48]} />
        <meshStandardMaterial color={nodeColor} metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function MiniDnaSculpture({ light }: { light: boolean }) {
  const strandA = light ? "#F5F3ED" : "#192B45";
  const strandB = light ? "#A4B2A0" : "#3158A5";

  const pairs = useMemo(() => {
    const arr = [];
    const count = 9;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = (t - 0.5) * 2.1;
      const a = t * Math.PI * 2;
      const p1 = new THREE.Vector3(Math.cos(a) * 0.52, y, Math.sin(a) * 0.52);
      const p2 = new THREE.Vector3(Math.cos(a + Math.PI) * 0.52, y, Math.sin(a + Math.PI) * 0.52);
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      const dir = p2.clone().sub(p1);
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      arr.push({ p1, p2, mid, quat, len: dir.length() });
    }
    return arr;
  }, []);

  return (
    <group rotation={[0.15, 0, -0.22]} scale={1.08}>
      {pairs.map((p, i) => (
        <group key={i}>
          <mesh position={p.mid} quaternion={p.quat}>
            <cylinderGeometry args={[0.02, 0.02, p.len, 8]} />
            <meshStandardMaterial color="#E7E6E0" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={p.p1}>
            <sphereGeometry args={[0.1, 20, 20]} />
            <meshPhysicalMaterial color={strandA} roughness={0.18} metalness={0.25} clearcoat={0.8} />
          </mesh>
          <mesh position={p.p2}>
            <sphereGeometry args={[0.1, 20, 20]} />
            <meshPhysicalMaterial color={strandB} roughness={0.18} metalness={0.25} clearcoat={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function PharmaCrossSculpture({ light }: { light: boolean }) {
  const crossColor = light ? "#A4B2A0" : "#3158A5";
  const ringColor = light ? "#F5F3ED" : "#192B45";
  return (
    <group rotation={[0.2, 0.3, 0]} scale={1.12}>
      {/* Vertical Arm */}
      <mesh>
        <boxGeometry args={[0.42, 1.38, 0.24]} />
        <meshPhysicalMaterial color={crossColor} roughness={0.16} metalness={0.22} clearcoat={0.85} />
      </mesh>
      {/* Horizontal Arm */}
      <mesh>
        <boxGeometry args={[1.38, 0.42, 0.24]} />
        <meshPhysicalMaterial color={crossColor} roughness={0.16} metalness={0.22} clearcoat={0.85} />
      </mesh>
      {/* Protective Orbital Ring */}
      <mesh rotation={[0.35, 0.25, 0]}>
        <torusGeometry args={[1.05, 0.028, 12, 64]} />
        <meshStandardMaterial color={ringColor} metalness={0.82} roughness={0.2} />
      </mesh>
    </group>
  );
}

function AccentMesh({
  variant,
  light = false,
}: {
  variant: Pharma3DVariant;
  light?: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const time = useRef(0);

  useFrame((_, delta) => {
    if (!ref.current) return;
    time.current += Math.min(delta, 0.05);
    ref.current.rotation.y = Math.sin(time.current * 0.35) * 0.6;
  });

  return (
    <group ref={ref}>
      {variant === "capsule" && <CapsuleSculpture light={light} />}
      {variant === "vial" && <VialSculpture light={light} />}
      {variant === "molecule" && <MoleculeRingSculpture light={light} />}
      {variant === "dna" && <MiniDnaSculpture light={light} />}
      {variant === "cross" && <PharmaCrossSculpture light={light} />}
    </group>
  );
}

export function MiniMolecularAccent({
  variant = "capsule",
  light = false,
  className = "h-48 w-48 sm:h-60 sm:w-60",
}: {
  variant?: Pharma3DVariant;
  light?: boolean;
  className?: string;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const webgl = useWebGLSupport();
  const still = useMediaQuery(REDUCED_MOTION);
  const [seen, setSeen] = useState(false);
  const [inView, setInView] = useState(false);

  // Create the canvas when it is first approached; animate only while visible.
  useEffect(() => {
    if (!holder.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: "120px" }
    );
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={holder}
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {seen && webgl && (
        <MiniErrorBoundary>
          <Canvas
            frameloop={inView && !still ? "always" : "demand"}
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, 4.1], fov: 40 }}
            gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
          >
            <directionalLight position={[5, 6, 5]} intensity={1.8} color="#FFFDF9" />
            <directionalLight position={[-4, -3, 3]} intensity={0.6} color="#9dbcf5" />
            <StudioLight intensity={0.9} />
            <AccentMesh variant={variant} light={light} />
          </Canvas>
        </MiniErrorBoundary>
      )}
    </div>
  );
}
