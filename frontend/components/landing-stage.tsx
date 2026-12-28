"use client";

import { useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { SceneSlot } from "@/components/three/scene-slot";
import { useReducedMotion } from "@/lib/use-media-query";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const LandingScene = dynamic(() => import("@/components/three/landing-scene"), { ssr: false });

/** Pins the 3D room behind its children and feeds it their scroll progress. The children are server-rendered. */
export function LandingStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const still = useReducedMotion();

  useGSAP(() => {
    if (still) return;
    const lenis = new Lenis({ duration: 1.1 });
    const raf = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => { progress.current = self.progress; },
      onRefresh: (self) => { progress.current = self.progress; },
    });
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, { dependencies: [still], revertOnUpdate: true });

  return (
    <div ref={root} className="relative -mt-16">
      <div className="sticky top-0 -z-10 h-svh">
        <SceneSlot
          className="absolute inset-0"
          fallback={<div className="size-full bg-[radial-gradient(45%_55%_at_72%_42%,var(--warm),transparent)] opacity-20" />}
        >
          {(scene) => <LandingScene {...scene} progress={progress} />}
        </SceneSlot>
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 via-40% to-transparent to-65% md:bg-gradient-to-r md:via-background/60 md:via-35% md:to-60%" />
      </div>
      <div className="-mt-[100svh]">{children}</div>
    </div>
  );
}
