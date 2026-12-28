"use client";

import { useRef } from "react";
import { Float } from "@react-three/drei";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { Group } from "three";
import { SceneCanvas } from "@/components/three/scene-canvas";
import type { SceneState } from "@/components/three/scene-slot";
import { StudioLight } from "@/components/three/studio-light";
import { Ticket } from "@/components/three/ticket";

const REST = { x: -0.12, y: -0.28, z: 0.06 };

function TurningTicket({ still, title, seats, bookingId }: { still: boolean; title: string; seats: string; bookingId: number }) {
  const group = useRef<Group>(null);

  useGSAP(() => {
    if (still || !group.current) return;
    gsap.from(group.current.rotation, { y: REST.y - Math.PI * 2, duration: 1.8, ease: "power3.out" });
    gsap.from(group.current.position, { y: -3, duration: 1.4, ease: "back.out(1.3)" });
  }, { dependencies: [still] });

  return (
    <group ref={group} rotation={[REST.x, REST.y, REST.z]}>
      <Float enabled={!still} speed={1.6} rotationIntensity={0.35} floatIntensity={0.5}>
        <Ticket title={title} detail={`Seats ${seats}`} stub={`#${bookingId}`} />
      </Float>
    </group>
  );
}

export default function TicketScene({ title, seats, bookingId, ...scene }: SceneState & { title: string; seats: string; bookingId: number }) {
  return (
    <SceneCanvas {...scene} camera={{ position: [0, 0, 5], fov: 32 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={2} color="#ffe2bd" />
      <TurningTicket still={scene.still} title={title} seats={seats} bookingId={bookingId} />
      <StudioLight />
    </SceneCanvas>
  );
}
