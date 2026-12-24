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
    if (reduced) return;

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
  const stageScale = 1 + scrollP * 0.10;
  const stageRotateY = pointer.x * 11;
  const stageRotateX = scrollP * 11 - pointer.y * 6;
  const stageY = scrollP * -34;

  return (
    <section
      ref={sectionRef}
      aria-label="Mark Device 3D Showfloor"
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
      className="relative z-10 overflow-hidden border-b border-stone-200 bg-gradient-to-b from-[#faf9f7]/55 via-white/30 to-[#f1efe9]/55 text-slate-950"
    >
      {/* Dynamic soft studio spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(640px circle at ${pointer.px}% ${pointer.py}%, rgba(15, 61, 145, 0.065), rgba(17, 19, 24, 0.025) 42%, transparent 72%)`
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_100%,rgba(226,224,219,0.55),transparent_68%)]"
      />
      {/* Subtle architectural perspective floor grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] origin-bottom [transform:perspective(680px)_rotateX(58deg)] bg-[linear-gradient(to_right,rgba(17,19,24,0.055)_1px,transparent_1px),linear-gradient(to_top,rgba(17,19,24,0.055)_1px,transparent_1px)] bg-[size:68px_68px]"
      />

      <div className="relative mx-auto flex min-h-[calc(100svh-68px)] max-w-[1360px] flex-col justify-between px-4 pb-6 pt-7 sm:px-5 sm:pb-10 sm:pt-10 lg:min-h-[88vh] lg:pt-12">
        {/* Top Monumental Masthead */}
        <div
          className="text-center"
          style={{
            transform: `translate3d(0, ${(scrollP * -28).toFixed(1)}px, 0)`,
            opacity: Math.max(0.25, 1 - scrollP * 1.1)
          }}
        >
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-md-blue sm:text-[11px] sm:tracking-[0.28em]">
            Mark Device · Automated Packaging · Since 2010
          </p>
          <h1 className="mt-2.5 font-display text-[clamp(30px,8vw,76px)] font-extrabold uppercase leading-[0.98] tracking-[0.04em] sm:mt-3 sm:leading-[0.96] sm:tracking-[0.06em]">
            <span className="bg-gradient-to-b from-[#111318] via-[#262b35] to-[#5a6373] bg-clip-text text-transparent">
              Precision in Motion
            </span>
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-xs leading-relaxed text-slate-600 sm:mt-3 sm:text-base">
            {totalMachines} industrial machine series · {totalVariants} model variants across coding,
            packaging, robotics &amp; conveying.
          </p>
        </div>

        {/* Center 3D Orbital Showfloor Stage */}
        <div className="relative my-5 grid items-center gap-4 sm:my-8 sm:gap-6 lg:grid-cols-[200px_1fr_200px]">
          {/* Left Edge Telemetry */}
          <div className="hidden space-y-5 text-left lg:block">
            <div className="border-l-2 border-md-blue pl-4">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-md-blue">
                <Gauge className="h-3.5 w-3.5" /> Output
              </div>
              <div className="mt-1 font-display text-xl font-extrabold text-slate-900">
                {active.speedLabel}
              </div>
            </div>
            <div className="border-l border-stone-300 pl-4">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                <Layers className="h-3.5 w-3.5" /> Model
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-slate-800">{active.model}</div>
            </div>
          </div>

          {/* Center Floating 3D Platform + Machine */}
          <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center [perspective:1500px]">
            {/* Rotating 3D Calibration Halo Ring beneath the machine */}
            <div
              aria-hidden="true"
              className="stage-floor-ring pointer-events-none absolute -bottom-5 h-56 w-[88%] rounded-full border border-slate-900/15 sm:h-64"
            />
            <div
              aria-hidden="true"
              className="stage-floor-ring-inner pointer-events-none absolute -bottom-3 h-48 w-[72%] rounded-full border border-dashed border-md-blue/25 sm:h-52"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 h-16 w-[66%] rounded-full bg-slate-900/10 blur-2xl"
            />

            {/* Floating Machine Display Card */}
            <button
              type="button"
              onClick={() => onInspect(active)}
              className="group relative z-10 w-full cursor-pointer overflow-hidden rounded-[26px] border border-stone-200 bg-white p-5 text-left shadow-[0_32px_80px_rgba(17,19,24,0.12)] sm:p-8"
              style={{
                transform: `perspective(1500px) translate3d(0, ${stageY.toFixed(1)}px, 28px) rotateX(${stageRotateX.toFixed(2)}deg) rotateY(${stageRotateY.toFixed(2)}deg) scale(${stageScale.toFixed(3)})`,
                transformStyle: "preserve-3d",
                transition: "transform 160ms cubic-bezier(0.22, 1, 0.36, 1)"
              }}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-md-dark px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                  {active.id === machine.id ? "Latest Release" : "Featured Flagship"} · {active.model}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition group-hover:text-md-blue">
                  3D Specs <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <img
                key={active.id}
                src={resolveImageUrl(active.image)}
                alt={`${active.model} ${active.name}`}
                className="stage-machine-swap aspect-[16/10] max-h-[220px] w-full object-contain transition duration-500 group-hover:scale-[1.03] sm:aspect-[16/8] sm:max-h-[300px]"
              />
            </button>

            {/* Compact Mobile Telemetry Strip (shown on phones/tablets) */}
            <div className="relative z-10 mt-4 grid w-full grid-cols-3 gap-2 rounded-2xl border border-stone-200 bg-white/90 p-3 text-center shadow-sm backdrop-blur-md lg:hidden">
              <div className="min-w-0">
                <span className="block font-mono text-[9px] uppercase tracking-wider text-md-blue">Output</span>
                <strong className="mt-0.5 block truncate font-mono text-[11px] font-bold text-slate-900">
                  {active.speedLabel}
                </strong>
              </div>
              <div className="min-w-0 border-x border-stone-200 px-1">
                <span className="block font-mono text-[9px] uppercase tracking-wider text-md-blue">Power</span>
                <strong className="mt-0.5 block truncate font-mono text-[11px] font-bold text-slate-900">
                  {active.powerLabel}
                </strong>
              </div>
              <div className="min-w-0">
                <span className="block font-mono text-[9px] uppercase tracking-wider text-md-blue">Supply</span>
                <strong className="mt-0.5 block truncate font-mono text-[11px] font-bold text-slate-900">
                  {active.powerSupply.split("/")[0].trim()}
                </strong>
              </div>
            </div>
          </div>

          {/* Right Edge Telemetry */}
          <div className="hidden space-y-5 text-right lg:block">
            <div className="border-r-2 border-slate-900 pr-4">
              <div className="flex items-center justify-end gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-md-blue">
                Power <Zap className="h-3.5 w-3.5" />
              </div>
              <div className="mt-1 font-display text-xl font-extrabold text-slate-900">
                {active.powerLabel}
              </div>
            </div>
            <div className="border-r border-stone-300 pr-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                Supply
              </div>
              <div className="mt-1 font-mono text-xs font-bold text-slate-800">
                {active.powerSupply}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Docked Glass Control Bar (Switch Machines Live on 3D Stage!) */}
        <div className="relative z-20 mx-auto flex w-full max-w-4xl flex-col gap-2.5 rounded-2xl border border-stone-200 bg-white/85 p-2.5 shadow-[0_14px_40px_rgba(17,19,24,0.08)] backdrop-blur-xl sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
          <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto sm:flex-wrap">
            {dockMachines.map((m) => {
              const isAct = m.id === active.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveId(m.id)}
                  className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 font-mono text-[11px] font-bold transition sm:text-xs ${
                    isAct
                      ? "bg-md-dark text-white shadow-sm"
                      : "text-slate-600 hover:bg-stone-100 hover:text-slate-950"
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
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 text-xs font-semibold text-slate-800 transition hover:border-slate-900 sm:h-9"
            >
              Inspect Specs
            </button>
            <button
              type="button"
              onClick={() => onQuote(active)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-md-blue px-4 text-xs font-bold text-white transition hover:bg-md-blue-deep sm:h-9"
            >
              Get Quote <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onJumpCategory("all")}
              className="hidden h-9 items-center rounded-xl px-3 text-xs font-semibold text-slate-600 hover:text-md-blue sm:inline-flex"
            >
              All {totalMachines} ↓
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
