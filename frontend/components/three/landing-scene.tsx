"use client";

import { useMemo, useRef, type RefObject } from "react";
import { Float, Sparkles } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { AdditiveBlending, DoubleSide, Quaternion, Vector3, type Group, type ShaderMaterial } from "three";
import { Auditorium, SCREEN, type RoomSeat } from "@/components/three/auditorium";
import { FilmReel } from "@/components/three/film-reel";
import { SceneCanvas } from "@/components/three/scene-canvas";
import type { SceneState } from "@/components/three/scene-slot";
import { StudioLight } from "@/components/three/studio-light";
import { Ticket } from "@/components/three/ticket";

const ROWS = 6;
const COLUMNS = 10;
const CHOSEN = { row: 3, column: 6 };
const LENS = new Vector3(0.95, 5.35, 13.2);

const ROOM: RoomSeat[] = Array.from({ length: ROWS * COLUMNS }, (_, index) => {
  const row = Math.floor(index / COLUMNS);
  const column = index % COLUMNS;
  return { key: index, row, column, state: row === CHOSEN.row && column === CHOSEN.column ? "selected" : "free" };
});

const beamVertex = /* glsl */ `
  varying float vAlong; varying vec3 vNormalView; varying vec3 vView;
  void main() {
    vAlong = uv.y;
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vView = normalize(-p.xyz);
    gl_Position = projectionMatrix * p;
  }`;
const beamFragment = /* glsl */ `
  uniform float uStrength;
  varying float vAlong; varying vec3 vNormalView; varying vec3 vView;
  void main() {
    float edge = pow(abs(dot(normalize(vNormalView), normalize(vView))), 1.6);
    gl_FragColor = vec4(1.0, 0.8, 0.55, edge * mix(0.05, 0.34, pow(vAlong, 2.0)) * uStrength);
  }`;

function Beam({ strength }: { strength: { value: number } }) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uStrength: { value: 1 } }), []);

  // Fiber copies uniforms into the material, so the live copy has to be written each frame.
  useFrame(() => {
    if (material.current) material.current.uniforms.uStrength.value = strength.value;
  });

  const { length, middle, turn } = useMemo(() => {
    const end = new Vector3(0, SCREEN.y, 0.1);
    const direction = LENS.clone().sub(end);
    return {
      length: direction.length(),
      middle: end.clone().add(LENS).multiplyScalar(0.5),
      turn: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize()),
    };
  }, []);
  return (
    <mesh position={middle} quaternion={turn}>
      <cylinderGeometry args={[0.07, 2.3, length, 48, 1, true]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={beamVertex} fragmentShader={beamFragment} transparent depthWrite={false} blending={AdditiveBlending} side={DoubleSide} />
    </mesh>
  );
}

/** Camera and ticket for each scroll stop: hero, choose a film, pick a seat, get the ticket. */
const STOPS = [
  { camera: [0, 5.1, 17.6], look: [0, 4.1, 0], ticket: [-0.1, 3.95, 14], turn: [-0.1, -0.35, 0.14] },
  { camera: [0, 3.5, 14.8], look: [0, 2.9, 0], ticket: [-6, 6, 12], turn: [0.6, 1.6, 0.8] },
  { camera: [2.6, 6.4, 10.4], look: [0.7, 1.1, 6.6], ticket: [4, 9, 8], turn: [0.6, 3, 0.5] },
  { camera: [0, 4.2, 15.4], look: [0, 3.2, 0], ticket: [0, 3.75, 11.4], turn: [-0.08, Math.PI * 2 - 0.22, 0.07] },
] as const;

function Stage({ progress, still }: { progress: RefObject<number>; still: boolean }) {
  const reel = useRef<Group>(null);
  const ticket = useRef<Group>(null);
  const timeline = useRef<gsap.core.Timeline>(null);
  const shown = useRef(0);
  const pose = useMemo(() => ({ camera: new Vector3(...STOPS[0].camera), look: new Vector3(...STOPS[0].look) }), []);
  const beam = useMemo(() => ({ value: 1 }), []);
  const size = useThree((state) => state.size);

  useGSAP(() => {
    if (!ticket.current) return;
    const tl = gsap.timeline({ paused: true, defaults: { duration: 1, ease: "sine.inOut" } });
    STOPS.slice(1).forEach((stop, index) => {
      const [cx, cy, cz] = stop.camera;
      const [lx, ly, lz] = stop.look;
      const [tx, ty, tz] = stop.ticket;
      const [rx, ry, rz] = stop.turn;
      tl.to(pose.camera, { x: cx, y: cy, z: cz }, index)
        .to(pose.look, { x: lx, y: ly, z: lz }, index)
        .to(ticket.current!.position, { x: tx, y: ty, z: tz }, index)
        .to(ticket.current!.rotation, { x: rx, y: ry, z: rz }, index);
    });
    // The beam would slice across the ticket at the last stop, so it dims first.
    tl.to(beam, { value: 0 }, STOPS.length - 2);
    timeline.current = tl;
  });

  useFrame(({ camera }, delta) => {
    if (!still) {
      shown.current += (progress.current - shown.current) * (1 - Math.exp(-6 * delta));
      timeline.current?.progress(shown.current);
      if (reel.current) reel.current.rotation.z -= delta * 0.55;
    }
    camera.position.copy(pose.camera);
    camera.lookAt(pose.look);
    // Keep the subject clear of the copy: right of it on wide screens, above it on phones.
    if ("setViewOffset" in camera) {
      const wide = size.width >= 768;
      if ("fov" in camera) camera.fov = size.width < size.height ? 62 : 42;
      camera.setViewOffset(size.width, size.height, wide ? -size.width * 0.21 : 0, wide ? 0 : size.height * 0.2, size.width, size.height);
    }
  });

  return (
    <>
      <Auditorium seats={ROOM} rows={ROWS} columns={COLUMNS} />
      <Beam strength={beam} />
      {!still && <Sparkles count={90} size={2.2} speed={0.25} opacity={0.5} color="#ffd9a6" scale={[5, 4, 11]} position={[0.8, 4.2, 8]} />}
      <group ref={reel} position={[LENS.x + 0.15, LENS.y - 0.2, LENS.z + 0.35]} rotation={[0, -0.45, 0]} scale={0.72}><FilmReel /></group>
      <group ref={ticket} position={[...STOPS[0].ticket]} rotation={[...STOPS[0].turn]}>
        <Float enabled={!still} speed={1.8} rotationIntensity={0.4} floatIntensity={0.4}>
          <Ticket title="Admit one" detail="Your film. Your seat." stub="FRAME" scale={0.52} />
        </Float>
      </group>
      <pointLight position={[-1, 5.5, 14.8]} intensity={9} distance={5} color="#ffe0b8" />
      <pointLight position={[-1, 6.5, 16.5]} intensity={14} distance={9} color="#ffe0b8" />
    </>
  );
}

export default function LandingScene({ progress, ...scene }: SceneState & { progress: RefObject<number> }) {
  return (
    <SceneCanvas {...scene} camera={{ fov: 42 }}>
      <fog attach="fog" args={["#0b0908", 12, 30]} />
      <ambientLight intensity={0.25} color="#ffd9b0" />
      <Stage progress={progress} still={scene.still} />
      <StudioLight intensity={0.7} />
    </SceneCanvas>
  );
}
