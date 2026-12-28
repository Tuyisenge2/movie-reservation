"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { Canvas, useThree, type CanvasProps } from "@react-three/fiber";
import { NeutralToneMapping } from "three";
import type { SceneState } from "@/components/three/scene-slot";

function ContextGuard({ onFail }: { onFail: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    // Removed on unmount, because Fiber deliberately loses the context when it disposes.
    canvas.addEventListener("webglcontextlost", onFail);
    return () => canvas.removeEventListener("webglcontextlost", onFail);
  }, [canvas, onFail]);
  return null;
}

/** The only place that creates a WebGL canvas. Load it through next/dynamic. */
export function SceneCanvas({ active, still, onFail, camera, children }: SceneState & {
  camera?: CanvasProps["camera"];
  children: ReactNode;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={camera}
      frameloop={!active ? "never" : still ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping }}
      style={{ pointerEvents: "none" }}
    >
      <ContextGuard onFail={onFail} />
      <Suspense fallback={null}>{children}</Suspense>
    </Canvas>
  );
}
