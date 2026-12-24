"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Gauge, Sparkles, Zap } from "lucide-react";
import type { Machine } from "@/lib/types";
import { resolveImageUrl } from "@/lib/api";

interface LatestSpotlightProps {
  machine: Machine;
  totalVariants: number;
  onInspect: (machine: Machine) => void;
  onQuote: (machine: Machine) => void;
}

export default function LatestSpotlight({
  machine,
  totalVariants,
  onInspect,
  onQuote
}: LatestSpotlightProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollP, setScrollP] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let raf = 0;
    const tick = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, el.offsetHeight * 0.9)));
      setScrollP(p);
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const titleY = scrollP * -54;
  const titleOpacity = Math.max(0.15, 1 - scrollP * 1.15);
  const stageScale = 1 + scrollP * 0.08;
  const stageRotateX = scrollP * 10 - tilt.y * 6;
  const stageRotateY = tilt.x * 8;
  const stageY = scrollP * -28;

  return (
    <section
      ref={sectionRef}
      aria-label="Latest Machine Spotlight"
      className="relative z-10 overflow-hidden bg-md-dark text-white"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        setTilt({
          x: (e.clientX / window.innerWidth - 0.5) * 2,
          y: (e.clientY / window.innerHeight - 0.5) * 2
        });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      {/* Subtle Apple-style Obsidian Ambient Lighting */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_18%,rgba(233,166,92,0.16),transparent_68%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_88%,rgba(24,62,148,0.28),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-md-gold/40 to-transparent" />

      <div className="relative mx-auto flex min-h-[88vh] max-w-[1320px] flex-col items-center justify-center px-5 pb-16 pt-12 text-center">
        {/* Top Gliding Copy */}
        <div
          style={{
            transform: `translate3d(0, ${titleY.toFixed(1)}px, 0)`,
            opacity: titleOpacity,
            transition: "transform 120ms linear"
          }}
        >
          <div className="apple-text-glide mb-5 inline-flex items-center gap-2 rounded-full border border-md-gold/30 bg-white/[0.04] px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-md-gold backdrop-blur-xl">
            <Sparkles className="h-3.5 w-3.5" />
            Latest Release · {machine.model}
          </div>

          <h1 className="apple-text-glide mx-auto max-w-4xl font-display text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-6xl lg:text-[68px]">
            <span className="bg-gradient-to-b from-white via-stone-100 to-stone-400 bg-clip-text text-transparent">
              {machine.name}
            </span>
          </h1>

          <p className="apple-text-glide mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {machine.summary}
          </p>

          <div className="apple-text-glide mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onInspect(machine)}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-md-orange to-amber-500 px-7 text-sm font-bold text-white shadow-[0_14px_40px_rgba(217,106,27,0.38)] transition hover:-translate-y-0.5 hover:brightness-110"
            >
              Explore Specifications
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onQuote(machine)}
              className="inline-flex h-12 items-center rounded-full border border-white/20 bg-white/[0.06] px-7 text-sm font-semibold text-white backdrop-blur-md transition hover:border-md-gold/60 hover:bg-white/10"
            >
              Request Quote
            </button>
          </div>
        </div>

        {/* Massive Floating HD Machine Stage */}
        <div className="relative mt-10 w-full max-w-4xl [perspective:1600px]">
          {/* Left Floating Glass Metric Pill */}
          <div
            className="pointer-events-none absolute -left-4 top-10 z-20 hidden rounded-2xl border border-white/15 bg-md-dark-elevated/85 px-4 py-3 text-left shadow-2xl backdrop-blur-xl md:block"
            style={{
              transform: `translate3d(${(tilt.x * -18).toFixed(1)}px, ${(scrollP * -40).toFixed(1)}px, 60px)`,
              transition: "transform 160ms linear"
            }}
          >
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-md-gold">
              <Gauge className="h-3.5 w-3.5" /> Peak Output
            </div>
            <div className="mt-0.5 font-mono text-sm font-bold text-white">{machine.speedLabel}</div>
          </div>

          {/* Right Floating Glass Metric Pill */}
          <div
            className="pointer-events-none absolute -right-4 bottom-12 z-20 hidden rounded-2xl border border-white/15 bg-md-dark-elevated/85 px-4 py-3 text-left shadow-2xl backdrop-blur-xl md:block"
            style={{
              transform: `translate3d(${(tilt.x * 18).toFixed(1)}px, ${(scrollP * 32).toFixed(1)}px, 70px)`,
              transition: "transform 160ms linear"
            }}
          >
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-sky-300">
              <Zap className="h-3.5 w-3.5" /> Power Rating
            </div>
            <div className="mt-0.5 font-mono text-sm font-bold text-white">{machine.powerLabel}</div>
          </div>

          <div
            onClick={() => onInspect(machine)}
            className="group relative cursor-pointer overflow-hidden rounded-[28px] border border-white/20 bg-white p-6 shadow-[0_50px_120px_rgba(0,0,0,0.75)] sm:p-10"
            style={{
              transform: `perspective(1600px) translate3d(0, ${stageY.toFixed(1)}px, 24px) rotateX(${stageRotateX.toFixed(2)}deg) rotateY(${stageRotateY.toFixed(2)}deg) scale(${stageScale.toFixed(3)})`,
              transformStyle: "preserve-3d",
              transition: "transform 130ms linear"
            }}
          >
            <img
              src={resolveImageUrl(machine.image)}
              alt={`${machine.model} ${machine.name}`}
              className="apple-img-glide aspect-[16/9] max-h-[380px] w-full object-contain transition duration-500 group-hover:scale-[1.03]"
            />
          </div>
        </div>

        {/* Sleek Key Numbers Strip */}
        <div className="mt-10 grid w-full max-w-3xl grid-cols-2 gap-6 border-t border-white/10 pt-6 sm:grid-cols-4">
          {[
            [String(totalVariants), "Model Variants"],
            ["8", "Machine Families"],
            ["600/min", "Peak Wrap Speed"],
            ["2 Offices", "Kannur · Mangalore"]
          ].map(([num, label]) => (
            <div key={label}>
              <strong className="block font-display text-xl font-extrabold text-white sm:text-2xl">
                {num}
              </strong>
              <span className="text-[11px] uppercase tracking-wider text-slate-400">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
