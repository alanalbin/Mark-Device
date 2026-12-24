"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronRight, Gauge, Layers, Zap } from "lucide-react";
import type { Machine } from "@/lib/types";
import { resolveImageUrl } from "@/lib/api";

interface LatestSpotlightProps {
  machine: Machine;
  machines: Machine[];
  totalMachines: number;
  totalVariants: number;
  onInspect: (machine: Machine) => void;
  onQuote: (machine: Machine) => void;
  onJumpCategory: (catId: string) => void;
}

export default function LatestSpotlight({
  machine,
  machines,
  totalMachines,
  totalVariants,
  onInspect,
  onQuote,
  onJumpCategory
}: LatestSpotlightProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollP, setScrollP] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0, px: 50, py: 45 });

  // Interactive 3-machine turntable dock (Latest + SZ5800 + WP-30/50 fallback)
  const dockMachines = useMemo(() => {
    const picks: Machine[] = [machine];
    for (const id of ["SZ5800", "GDS210B-10", "WP-30-50", "WP-20", "FL-300D"]) {
      if (picks.length >= 3) break;
      const found = machines.find((m) => m.id === id);
      if (found && !picks.some((p) => p.id === found.id)) picks.push(found);
    }
    return picks;
  }, [machine, machines]);

  const [activeId, setActiveId] = useState(machine.id);
  const active = dockMachines.find((m) => m.id === activeId) || machine;

  useEffect(() => {
    setActiveId(machine.id);
  }, [machine.id]);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isMobile =
      window.innerWidth < 768 || window.matchMedia?.("(pointer: coarse)").matches;
    // Skip continuous scroll-driven React re-renders on phones for silky-smooth scrolling
    if (reduced || isMobile) return;

    let raf = 0;
    const tick = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, el.offsetHeight)));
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

  // Cinematic 3D camera dolly-zoom + gentle cursor orbit
  const stageScale = 1 + scrollP * 0.09;
  const stageRotateY = pointer.x * 11;
  const stageRotateX = scrollP * 10 - pointer.y * 6;
  const stageY = scrollP * -32;

  return (
    <section
      ref={sectionRef}
      aria-label="Mark Device Fluid 3D Showfloor"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        setPointer({
          x: (e.clientX / Math.max(1, r.width) - 0.5) * 2,
          y: (e.clientY / Math.max(1, r.height) - 0.5) * 2,
          px: ((e.clientX - r.left) / Math.max(1, r.width)) * 100,
          py: ((e.clientY - r.top) / Math.max(1, r.height)) * 100
        });
      }}
      onPointerLeave={() => setPointer({ x: 0, y: 0, px: 50, py: 45 })}
      className="relative z-10 overflow-hidden border-b border-white/10 bg-transparent text-white"
    >
      {/* Subtle atmospheric cursor glow letting the live WebGL fluid smoke shine straight through */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(640px circle at ${pointer.px}% ${pointer.py}%, rgba(96, 165, 250, 0.14), rgba(148, 163, 184, 0.04) 40%, transparent 72%)`
        }}
      />
      {/* Delicate bottom fade connecting smoothly into the showcase */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#070b14]/55 to-transparent"
      />

      <div className="relative mx-auto flex min-h-[calc(100svh-68px)] max-w-[1360px] flex-col justify-between px-4 pb-6 pt-7 sm:px-5 sm:pb-10 sm:pt-10 lg:min-h-[88vh] lg:pt-12">
        {/* Top Monumental Masthead */}
        <div
          className="text-center"
          style={{
            transform: `translate3d(0, ${(scrollP * -28).toFixed(1)}px, 0)`,
            opacity: Math.max(0.28, 1 - scrollP * 1.1)
          }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-900/45 px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-200 backdrop-blur-xl sm:text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-[0_0_10px_#60a5fa]" />
            Mark Device · Automated Packaging · Since 2010
          </span>
          <h2 className="mt-4 font-display text-[clamp(28px,7vw,70px)] font-extrabold uppercase leading-[0.98] tracking-[0.03em] sm:mt-5 sm:leading-[0.95] sm:tracking-[0.05em]">
            <span className="bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent sm:drop-shadow-[0_10px_30px_rgba(2,6,23,0.45)]">
              Precision in Motion
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-slate-300 sm:mt-4 sm:text-base">
            {totalMachines} industrial machine series · {totalVariants} model variants across coding,
            packaging, robotics &amp; conveying.
          </p>
        </div>

        {/* Center 3D Orbital Showfloor Stage */}
        <div className="relative my-5 grid items-center gap-4 sm:my-8 sm:gap-6 lg:grid-cols-[200px_1fr_200px]">
          {/* Left Edge Telemetry */}
          <div className="hidden space-y-5 text-left lg:block">
            <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur-xl">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-blue-300">
                <Gauge className="h-3.5 w-3.5" /> Output
              </div>
              <div className="mt-1 font-display text-lg font-extrabold text-white">
                {active.speedLabel}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-900/35 p-4 backdrop-blur-xl">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                <Layers className="h-3.5 w-3.5" /> Model
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-slate-100">{active.model}</div>
            </div>
          </div>

          {/* Center Floating Fluid Glass Platform + Machine */}
          <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center [perspective:1500px]">
            {/* Rotating 3D Calibration Halo Rings beneath the machine */}
            <div
              aria-hidden="true"
              className="stage-floor-ring pointer-events-none absolute -bottom-5 h-56 w-[88%] rounded-full border border-slate-300/20 sm:h-64"
            />
            <div
              aria-hidden="true"
              className="stage-floor-ring-inner pointer-events-none absolute -bottom-3 h-48 w-[72%] rounded-full border border-dashed border-blue-400/30 sm:h-52"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 h-16 w-[66%] rounded-full bg-blue-500/20 blur-2xl"
            />

            {/* Floating Smoked-Glass Outer Shell + Crisp Studio Inner Plate */}
            <button
              type="button"
              onClick={() => onInspect(active)}
              className="group relative z-10 w-full cursor-pointer overflow-hidden rounded-[28px] border border-white/15 bg-slate-900/50 p-3 text-left shadow-[0_36px_90px_rgba(2,6,23,0.65)] backdrop-blur-2xl sm:p-4"
              style={{
                transform: `perspective(1500px) translate3d(0, ${stageY.toFixed(1)}px, 28px) rotateX(${stageRotateX.toFixed(2)}deg) rotateY(${stageRotateY.toFixed(2)}deg) scale(${stageScale.toFixed(3)})`,
                transformStyle: "preserve-3d",
                transition: "transform 160ms cubic-bezier(0.22, 1, 0.36, 1)"
              }}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2 px-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-blue-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                  {active.id === machine.id ? "Latest Release" : "Featured Flagship"} · {active.model}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 transition group-hover:text-white">
                  3D Specs <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="overflow-hidden rounded-[20px] bg-[#f8fafc] p-4 ring-1 ring-white/25 sm:p-6">
                <img
                  key={active.id}
                  src={resolveImageUrl(active.image)}
                  alt={`${active.model} ${active.name}`}
                  className="stage-machine-swap aspect-[16/10] max-h-[210px] w-full object-contain transition duration-500 group-hover:scale-[1.03] sm:aspect-[16/8] sm:max-h-[290px]"
                />
              </div>
            </button>

            {/* Compact Mobile Telemetry Strip (shown on phones/tablets) */}
            <div className="relative z-10 mt-4 grid w-full grid-cols-3 gap-2 rounded-2xl border border-white/15 bg-slate-900/55 p-3 text-center backdrop-blur-xl lg:hidden">
              <div className="min-w-0">
                <span className="block font-mono text-[9px] uppercase tracking-wider text-blue-300">Output</span>
                <strong className="mt-0.5 block truncate font-mono text-[11px] font-bold text-white">
                  {active.speedLabel}
                </strong>
              </div>
              <div className="min-w-0 border-x border-white/10 px-1">
                <span className="block font-mono text-[9px] uppercase tracking-wider text-blue-300">Power</span>
                <strong className="mt-0.5 block truncate font-mono text-[11px] font-bold text-white">
                  {active.powerLabel}
                </strong>
              </div>
              <div className="min-w-0">
                <span className="block font-mono text-[9px] uppercase tracking-wider text-blue-300">Supply</span>
                <strong className="mt-0.5 block truncate font-mono text-[11px] font-bold text-white">
                  {active.powerSupply.split("/")[0].trim()}
                </strong>
              </div>
            </div>
          </div>

          {/* Right Edge Telemetry */}
          <div className="hidden space-y-5 text-right lg:block">
            <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur-xl">
              <div className="flex items-center justify-end gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-blue-300">
                Power <Zap className="h-3.5 w-3.5" />
              </div>
              <div className="mt-1 font-display text-lg font-extrabold text-white">
                {active.powerLabel}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-900/35 p-4 backdrop-blur-xl">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                Supply
              </div>
              <div className="mt-1 font-mono text-xs font-bold text-slate-100">
                {active.powerSupply}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Docked Liquid-Glass Control Bar (Switch Machines Live on 3D Stage!) */}
        <div className="relative z-20 mx-auto flex w-full max-w-4xl flex-col gap-2.5 rounded-3xl border border-white/15 bg-slate-900/55 p-2.5 shadow-[0_18px_48px_rgba(2,6,23,0.5)] backdrop-blur-2xl sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto sm:flex-wrap">
            {dockMachines.map((m) => {
              const isAct = m.id === active.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveId(m.id)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 font-mono text-[11px] font-bold transition sm:text-xs ${
                    isAct
                      ? "bg-white text-slate-950 shadow-sm"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {m.model}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => onInspect(active)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 text-xs font-semibold text-slate-100 transition hover:bg-white/15 sm:h-9"
            >
              Inspect Specs
            </button>
            <button
              type="button"
              onClick={() => onQuote(active)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-blue-600 px-5 text-xs font-bold text-white shadow-[0_6px_20px_rgba(37,99,235,0.4)] transition hover:bg-blue-500 sm:h-9"
            >
              Get Quote <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onJumpCategory("all")}
              className="hidden h-9 items-center rounded-full px-3 text-xs font-semibold text-slate-300 hover:text-white sm:inline-flex"
            >
              All {totalMachines} ↓
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
