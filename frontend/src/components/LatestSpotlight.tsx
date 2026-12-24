"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Cpu, Globe2, ShieldCheck, Zap } from "lucide-react";
import type { Machine } from "@/lib/types";
import { resolveImageUrl } from "@/lib/api";
import TiltCard from "./TiltCard";

interface LatestSpotlightProps {
  machine: Machine;
  totalMachines: number;
  totalVariants: number;
  onInspect: (machine: Machine) => void;
  onInspectById: (id: string) => void;
  onQuote: (machine: Machine) => void;
  onJumpCategory: (catId: string) => void;
}

const QUICK_CATEGORIES = [
  { id: "horizontal", label: "Horizontal Flow" },
  { id: "vertical", label: "Vertical VFFS" },
  { id: "premade", label: "Premade Pouch" },
  { id: "robotics", label: "Robotics & Cases" },
  { id: "food", label: "Food Processing" }
];

export default function LatestSpotlight({
  machine,
  totalMachines,
  totalVariants,
  onInspect,
  onInspectById,
  onQuote,
  onJumpCategory
}: LatestSpotlightProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollP, setScrollP] = useState(0);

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

  return (
    <section
      ref={sectionRef}
      aria-label="Mark Device Front Page Hero"
      className="relative z-10 overflow-hidden border-b border-slate-200/80 bg-white/75 backdrop-blur-[2px]"
    >
      {/* Subtle architectural blueprint hairline grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(15,58,138,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,58,138,0.035)_1px,transparent_1px)] bg-[size:64px_64px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16),transparent_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(29,78,216,0.09),transparent_68%)]"
      />

      <div className="relative mx-auto max-w-[1320px] px-5 pb-12 pt-10 lg:pb-16 lg:pt-14">
        {/* Asymmetric Editorial Split + Bento Showcase */}
        <div className="grid items-center gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-12">
          {/* LEFT: Crisp Architectural Typography & Direct Navigation */}
          <div
            style={{
              transform: `translate3d(0, ${(scrollP * -28).toFixed(1)}px, 0)`,
              opacity: Math.max(0.35, 1 - scrollP * 0.9),
              transition: "transform 110ms linear"
            }}
          >
            <div className="mb-5 inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-md-blue">
              <span className="h-[2px] w-7 bg-gradient-to-r from-md-blue to-sky-400" />
              One-Stop Provider · Since 2010
            </div>

            <h1 className="apple-text-glide font-display text-4xl font-extrabold leading-[1.03] tracking-[-0.035em] text-slate-950 sm:text-5xl xl:text-[62px]">
              Packaging Systems.
              <span className="mt-1 block bg-gradient-to-r from-md-blue via-blue-600 to-sky-500 bg-clip-text text-transparent">
                Engineered for Scale.
              </span>
            </h1>

            <p className="apple-text-glide mt-5 max-w-lg text-[15px] leading-relaxed text-slate-600 sm:text-base">
              Coding, packaging, and conveying automation built for continuous industrial output —
              from standalone servo wrappers to turnkey robotic end-of-line factories.
            </p>

            {/* Primary CTA Row */}
            <div className="apple-text-glide mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#catalog"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-md-dark px-7 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(7,17,32,0.20)] transition hover:-translate-y-0.5 hover:bg-md-orange"
              >
                Explore {totalMachines} Machines
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => onQuote(machine)}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-300 bg-white/90 px-6 text-sm font-semibold text-slate-800 transition hover:border-md-orange hover:text-md-orange"
              >
                Request a Quote
              </button>
            </div>

            {/* Direct Category Quick-Jump Chips */}
            <div className="mt-8 border-t border-slate-200/80 pt-5">
              <span className="mb-2.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Quick Jump by Family
              </span>
              <div className="flex flex-wrap gap-2">
                {QUICK_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onJumpCategory(c.id)}
                    className="rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-md-orange hover:bg-md-orange-soft hover:text-md-blue"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Asymmetric 3-Panel Interactive Bento Stage */}
          <div
            className="grid gap-4 sm:grid-cols-2"
            style={{
              transform: `perspective(1400px) translate3d(0, ${(scrollP * 18).toFixed(1)}px, 0) rotateX(${(scrollP * 4).toFixed(2)}deg)`,
              transition: "transform 130ms linear"
            }}
          >
            {/* Main Spotlight Card (spans full width on top) */}
            <TiltCard
              maxDeg={3.5}
              onClick={() => onInspect(machine)}
              className="group cursor-pointer overflow-hidden rounded-[24px] border border-slate-200/90 bg-white p-5 shadow-[0_20px_55px_rgba(7,17,32,0.08)] sm:col-span-2 sm:p-6"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-md-dark px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                    Latest Spotlight
                  </span>
                  <span className="font-mono text-xs font-bold text-md-blue">{machine.model}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition group-hover:text-md-orange">
                  View specs <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-slate-50/70 p-4">
                <img
                  src={resolveImageUrl(machine.image)}
                  alt={`${machine.model} ${machine.name}`}
                  className="apple-img-glide aspect-[16/8] max-h-[250px] w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-3.5">
                <div>
                  <h2 className="font-display text-base font-extrabold text-slate-900 sm:text-lg">
                    {machine.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">{machine.pouchType}</p>
                </div>
                <div className="flex items-center gap-4 font-mono text-xs">
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-slate-400">Speed</span>
                    <strong className="text-slate-900">{machine.speedLabel}</strong>
                  </div>
                  <div className="h-6 w-px bg-slate-200" />
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-slate-400">Power</span>
                    <strong className="text-slate-900">{machine.powerLabel}</strong>
                  </div>
                </div>
              </div>
            </TiltCard>

            {/* Bottom-Left Deep Sapphire Peak Speed Tile */}
            <TiltCard
              maxDeg={4}
              onClick={() => onInspectById("SZ5800")}
              className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-br from-md-dark via-md-dark-elevated to-md-blue p-5 text-white shadow-[0_18px_40px_rgba(7,17,32,0.18)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
                  Peak Line Speed
                </span>
                <Zap className="h-4 w-4 text-sky-300 transition group-hover:translate-x-0.5" />
              </div>
              <div className="mt-5">
                <div className="font-display text-3xl font-extrabold tracking-tight text-white">
                  600<span className="ml-1 text-base font-semibold text-sky-300">/min</span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  SZ5800 / SZ5800W High Speed Horizontal Wrapper
                </p>
              </div>
            </TiltCard>

            {/* Bottom-Right Titanium Portfolio Tile */}
            <a
              href="#workflow"
              className="group flex flex-col justify-between rounded-[22px] border border-slate-200 bg-md-porcelain p-5 transition hover:border-md-orange hover:bg-white hover:shadow-[0_18px_40px_rgba(7,17,32,0.08)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                  Full Portfolio
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-md-orange" />
              </div>
              <div className="mt-5">
                <div className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
                  {totalVariants}
                  <span className="ml-1.5 text-sm font-semibold text-md-blue">configs</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {totalMachines} series across 8 families · 7-step turnkey line
                </p>
              </div>
            </a>
          </div>
        </div>

        {/* Clean Horizontal Engineering Trust Bar */}
        <div className="mt-12 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-7 lg:grid-cols-4">
          {[
            [Cpu, "Servo & PLC Precision", "Digital recipe & seal control"],
            [ShieldCheck, "304 Stainless Builds", "Food-grade hygienic frames"],
            [Zap, "220V & 380V Ready", "Matched to Indian plants"],
            [Globe2, "Kannur & Mangalore", "Direct sales & tech support"]
          ].map(([Icon, title, sub]) => {
            const Ic = Icon as typeof Cpu;
            return (
              <div key={String(title)} className="flex items-center gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-md-blue shadow-sm">
                  <Ic className="h-4 w-4" />
                </div>
                <div>
                  <strong className="block text-xs font-bold text-slate-900">{String(title)}</strong>
                  <span className="block text-[11px] text-slate-500">{String(sub)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
