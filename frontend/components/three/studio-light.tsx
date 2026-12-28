"use client";

import { Environment, Lightformer } from "@react-three/drei";

/** Reflections and soft light built in code, so no HDR file is downloaded. */
export function StudioLight({ intensity = 1 }: { intensity?: number }) {
  return (
    <Environment resolution={128} frames={1} environmentIntensity={intensity}>
      <Lightformer intensity={4} color="#ffc98a" position={[4, 4, 3]} scale={[5, 3, 1]} />
      <Lightformer intensity={2.5} color="#ffffff" position={[-4, 2, 5]} scale={[3, 5, 1]} />
      <Lightformer intensity={1.5} color="#ff4d00" position={[0, -3, -5]} scale={[8, 2, 1]} />
    </Environment>
  );
}
