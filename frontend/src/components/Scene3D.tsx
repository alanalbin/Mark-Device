"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    AIFX?: {
      rescan?: () => void;
    };
  }
}

/**
 * Interactive Fluid Smoke Background (AIDesigner runtime):
 * - Uses data-aifx="fluid-smoke" with slate-steel tones (#475569, #94a3b8)
 * - Blends transparently over the Nordic Alabaster theme (#faf9f7)
 * - Keeps the top scroll progress rail synced with page scroll
 */
export default function Scene3D() {
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollP = Math.min(1, Math.max(0, window.scrollY / max));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${scrollP.toFixed(4)})`;
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    // Trigger a rescan in case the runtime script loaded before client navigation
    window.AIFX?.rescan?.();

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <div
        id="bg3dCanvas"
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          isolation: "isolate",
          pointerEvents: "none",
          background: "#faf9f7"
        }}
      >
        <div
          data-aifx="fluid-smoke"
          data-aifx-colors="#475569,#94a3b8"
          data-aifx-bg="#faf9f7"
          data-aifx-bg-alpha="0"
          data-aifx-speed="0.35"
          data-aifx-mouse="0.7"
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: -1,
            pointerEvents: "none",
            opacity: 0.42
          }}
        />
      </div>
      <div ref={progressRef} id="scrollProgress3d" aria-hidden="true" />
    </>
  );
}
