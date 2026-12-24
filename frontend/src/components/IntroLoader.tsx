"use client";

import { useEffect, useState } from "react";
import { resolveImageUrl } from "@/lib/api";

export default function IntroLoader() {
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">("loading");

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("done");
      return;
    }

    document.body.style.overflow = "hidden";

    const exitTimer = window.setTimeout(() => {
      setPhase("leaving");
      document.body.style.overflow = "";
    }, 1050);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 1580);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = "";
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-label="Mark Device"
      className={`intro-simple-overlay fixed inset-0 z-[300] flex flex-col items-center justify-center bg-[#070b14] ${
        phase === "leaving" ? "intro-simple-exit" : ""
      }`}
    >
      {/* Pure CSS soft radial halo (zero Gaussian blur GPU cost on mobile!) */}
      <div
        className="intro-halo pointer-events-none absolute h-64 w-64 rounded-full sm:h-80 sm:w-80"
        style={{
          background:
            "radial-gradient(circle, rgba(59, 130, 246, 0.28) 0%, rgba(37, 99, 235, 0.08) 42%, transparent 72%)"
        }}
      />

      {/* Centered Logo with smooth 3D settle + subtle metallic sheen sweep */}
      <div className="intro-logo-wrap relative overflow-hidden rounded-full p-2">
        <img
          src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
          alt="MARK DEVICE"
          className="intro-simple-logo relative z-10 h-12 w-auto max-w-[72vw] object-contain sm:h-16 md:h-20"
        />
        <div className="intro-sheen pointer-events-none absolute inset-0 z-20" aria-hidden="true" />
      </div>

      {/* Hairline animated progress glide bar */}
      <div className="relative mt-6 h-[2px] w-36 overflow-hidden rounded-full bg-white/10 sm:w-48">
        <div className="intro-bar-fill h-full rounded-full bg-gradient-to-r from-slate-400 via-blue-400 to-white" />
      </div>
    </div>
  );
}
