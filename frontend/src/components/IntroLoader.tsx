"use client";

import { useEffect, useState } from "react";
import { resolveImageUrl } from "@/lib/api";

export default function IntroLoader() {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">("loading");

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("done");
      return;
    }

    document.body.style.overflow = "hidden";
    const start = performance.now();
    const duration = 1350;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth ease-out cubic fill
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase("leaving");
        document.body.style.overflow = "";
        setTimeout(() => setPhase("done"), 680);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = "";
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-label="Loading Mark Device"
      className={`intro-loader-overlay fixed inset-0 z-[300] flex flex-col items-center justify-center bg-[#050d1c] ${
        phase === "leaving" ? "intro-loader-exit" : ""
      }`}
    >
      {/* Ambient Sapphire radial spotlight */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_50%,rgba(29,78,216,0.34),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_30%_25%_at_50%_50%,rgba(56,189,248,0.18),transparent_65%)]" />

      {/* 3D Orbital Rings + Centered Mark Device Logo */}
      <div className="relative flex h-56 w-56 max-w-[82vw] items-center justify-center [perspective:1100px] sm:h-72 sm:w-72">
        {/* Outer precision orbit ring */}
        <div className="intro-ring-outer pointer-events-none absolute inset-0 rounded-full border border-sky-400/25" />
        {/* Inner counter-rotating arc */}
        <div className="intro-ring-inner pointer-events-none absolute inset-5 rounded-full border-2 border-transparent border-r-sky-400/80 border-t-blue-500/90" />
        {/* Tilted 3D gyro ring */}
        <div className="intro-ring-gyro pointer-events-none absolute inset-2 rounded-full border border-dashed border-blue-400/35" />

        {/* Centered Uploaded Transparent Logo with 3D Entrance + Sheen */}
        <div className="intro-logo-stage relative z-10 overflow-hidden px-3 py-2">
          <img
            src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
            alt="MARK DEVICE"
            className="h-11 w-auto max-w-[210px] object-contain drop-shadow-[0_14px_34px_rgba(56,189,248,0.35)] sm:h-16 sm:max-w-none"
          />
          <div className="intro-logo-sheen pointer-events-none absolute inset-0" />
        </div>
      </div>

      {/* Minimal Precision Progress Bar */}
      <div className="relative z-10 mt-5 w-56 sm:w-64">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-sky-200/80">
          <span>Initializing Systems</span>
          <span>{progress}%</span>
        </div>
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-200 shadow-[0_0_14px_rgba(56,189,248,0.75)] transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <p className="relative z-10 mt-6 font-mono text-[10px] uppercase tracking-[0.28em] text-slate-400/80">
        Complete Packaging Solution · Since 2010
      </p>
    </div>
  );
}
