"use client";

import { Component, useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

export interface SceneState {
  /** False while the slot is off screen: the scene must stop rendering frames. */
  active: boolean;
  /** True when the visitor asked for less motion: render one still frame. */
  still: boolean;
  /** Swap the scene for its fallback, for example after a lost WebGL context. */
  onFail: () => void;
}

class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function supportsWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

/**
 * Decides when a 3D scene may exist. It contains no three.js itself, so pages can
 * render it cheaply and load the scene through next/dynamic.
 *
 * Next keeps recently visited routes mounted but hidden (cacheComponents), so the
 * scene is dropped in the effect cleanup and rebuilt when the page is shown again.
 */
export function SceneSlot({ className, fallback, children }: {
  className?: string;
  fallback?: ReactNode;
  children: (state: SceneState) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "ready" | "failed">("idle");
  const [active, setActive] = useState(false);
  const still = useReducedMotion();
  const onFail = useCallback(() => setStatus("failed"), []);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting);
      if (entry.isIntersecting) {
        setStatus((current) => (current === "idle" ? (supportsWebGL() ? "ready" : "failed") : current));
      }
    }, { rootMargin: "100px" });
    observer.observe(element);
    return () => {
      observer.disconnect();
      setActive(false);
      setStatus("idle");
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none", className)}>
      {status !== "ready" && fallback}
      {status === "ready" && (
        <SceneBoundary onFail={onFail}>{children({ active, still, onFail })}</SceneBoundary>
      )}
    </div>
  );
}
