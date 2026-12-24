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
    }, 850);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 1350);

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
      className={`intro-simple-overlay fixed inset-0 z-[300] flex items-center justify-center bg-[#070b14] ${
        phase === "leaving" ? "intro-simple-exit" : ""
      }`}
    >
      <img
        src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
        alt="MARK DEVICE"
        className="intro-simple-logo h-12 w-auto max-w-[72vw] object-contain sm:h-16 md:h-20"
      />
    </div>
  );
}
