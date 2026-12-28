"use client";

import { useMemo } from "react";
import { ExtrudeGeometry, Path, Shape } from "three";
import type { ThreeElements } from "@react-three/fiber";

const HOLES = 5;

function flange() {
  const shape = new Shape();
  shape.absarc(0, 0, 1, 0, Math.PI * 2, false);
  const hub = new Path();
  hub.absarc(0, 0, 0.1, 0, Math.PI * 2, true);
  shape.holes.push(hub);
  for (let i = 0; i < HOLES; i += 1) {
    const angle = (i / HOLES) * Math.PI * 2;
    const hole = new Path();
    hole.absarc(Math.cos(angle) * 0.56, Math.sin(angle) * 0.56, 0.235, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  return new ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 48 });
}

export function FilmReel(props: ThreeElements["group"]) {
  const geometry = useMemo(() => flange(), []);
  return (
    <group {...props}>
      {[0.12, -0.15].map((z) => (
        <mesh key={z} geometry={geometry} position-z={z}><meshStandardMaterial color="#cfc6bb" metalness={0.95} roughness={0.28} /></mesh>
      ))}
      <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.86, 0.86, 0.22, 64]} /><meshStandardMaterial color="#17100d" metalness={0.3} roughness={0.35} /></mesh>
      <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.2, 0.2, 0.42, 32]} /><meshStandardMaterial color="#ff4d00" roughness={0.4} /></mesh>
    </group>
  );
}
