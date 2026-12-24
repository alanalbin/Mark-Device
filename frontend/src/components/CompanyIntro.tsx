"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Machine } from "@/lib/types";
import { resolveImageUrl } from "@/lib/api";

interface CompanyIntroProps {
  totalMachines: number;
  totalCategories: number;
  totalVariants: number;
  machines?: Machine[];
  onSelectCategory?: (catId: string) => void;
  onInspectMachine?: (machine: Machine) => void;
}

const SHOWCASE_TILES = [
  {
    id: "SZ-580",
    catId: "horizontal",
    label: "Horizontal Flow",
    fallbackModel: "SZ-580",
    fallbackImage: "/images/pdf/SZ-580.jpg",
    floatClass: "float-tile-a"
  },
  {
    id: "GDS210-10",
    catId: "premade",
    label: "Rotary Pouch",
    fallbackModel: "GDS210-10",
    fallbackImage: "/images/pdf/GDS210-10.jpg",
    floatClass: "float-tile-b"
  },
  {
    id: "WP-20",
    catId: "robotics",
    label: "Cobot Palletizer",
    fallbackModel: "WP-20",
    fallbackImage: "/images/pdf/WP-20.jpg",
    floatClass: "float-tile-c"
  }
];

export default function CompanyIntro({
  totalMachines,
  totalCategories,
  totalVariants,
  machines = [],
  onSelectCategory,
  onInspectMachine
}: CompanyIntroProps) {
  const tiles = SHOWCASE_TILES.map((t) => {
    const live =
      machines.find((m) => m.id === t.id) ||
      machines.find((m) => m.model.toLowerCase() === t.fallbackModel.toLowerCase());
    return {
      ...t,
      live,
      model: live?.model || t.fallbackModel,
      image: live?.image || t.fallbackImage
    };
  });

  return (
    <section
      id="about"
      aria-label="About Mark Device"
      className="relative z-10 bg-[#070b14]/38 py-8 text-white sm:py-10 lg:flex lg:min-h-[calc(100svh-72px)] lg:flex-col lg:justify-between lg:py-7"
    >
      <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-between px-4 sm:px-6">
        {/* Top Architectural Metadata Bar */}
        <div>
          <div className="eyebrow-slide flex flex-wrap items-center justify-between gap-2 pb-3 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400 sm:text-[11px]">
            <span className="inline-flex items-center gap-2 text-amber-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)]" />
              Mark Device · Est. 2010
            </span>
            <span className="hidden sm:inline">Kannur · Mangalore · www.markdevice.com</span>
            <span className="text-amber-300">Import &amp; Export</span>
          </div>
          <div className="rule-draw h-[1px] w-full bg-gradient-to-r from-amber-400/70 via-white/15 to-transparent" />
        </div>

        {/* Main Split Hero: Editorial Left + Floating Authentic Machine Photo Grid Right */}
        <div className="my-auto grid items-center gap-8 py-6 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12 lg:py-5">
          {/* Left Column */}
          <div>
            <h1 className="headline-reveal font-display text-[clamp(28px,4.4vw,54px)] font-extrabold leading-[1.04] tracking-[-0.03em]">
              <span className="text-white">Engineering </span>
              <span className="headline-shimmer">Complete Packaging Lines</span>{" "}
              <span className="text-amber-100/90">for Modern Industry.</span>
            </h1>

            <div className="rule-draw mt-4 h-[3px] w-24 rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-transparent" />

            <p className="headline-reveal-d1 mt-5 max-w-xl text-sm leading-[1.72] text-slate-200 sm:text-[15.5px]">
              <strong className="font-semibold text-white">MARK DEVICE</strong> is a dedicated
              importer and supplier of automatic packaging and food processing machinery serving
              manufacturers from <span className="text-amber-200">Kannur, Kerala</span> and{" "}
              <span className="text-amber-200">Mangalore</span> — delivering turnkey lines tailored
              to your product, pouch format, and output.
            </p>

            {/* Quick inline division links (borderless) */}
            <div className="headline-reveal-d2 mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-300">
              {[
                ["Flow & VFFS", "horizontal"],
                ["Premade Pouch", "premade"],
                ["Vacuum", "vacuum"],
                ["Robotics & Cases", "robotics"],
                ["Food Processing", "food"]
              ].map(([lbl, catId]) => (
                <button
                  key={catId}
                  type="button"
                  onClick={() => onSelectCategory?.(catId)}
                  className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  {lbl}
                </button>
              ))}
            </div>

            <div className="headline-reveal-d3 mt-7 flex flex-wrap items-center gap-5">
              <a
                href="#catalog"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-6 text-sm font-bold text-slate-950 shadow-[0_8px_24px_rgba(245,158,11,0.32)] transition hover:-translate-y-0.5 hover:brightness-110"
              >
                Explore {totalMachines} Machines
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="group inline-flex items-center gap-1.5 border-b border-amber-300/50 pb-1 text-sm font-medium text-amber-100 transition hover:border-amber-300 hover:text-white"
              >
                Request a Quote
                <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* Right Column: Floating Borderless Studio Photo Mosaic (100% Authentic PDF Photos) */}
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
            {tiles.map((tile, i) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => {
                  if (tile.live && onInspectMachine) onInspectMachine(tile.live);
                  else onSelectCategory?.(tile.catId);
                }}
                className={`${tile.floatClass} group relative overflow-hidden rounded-3xl bg-slate-900/55 p-2 text-left shadow-card transition duration-300 hover:bg-slate-900/75 sm:p-2.5 ${
                  i === 0 ? "col-span-2" : ""
                }`}
              >
                <div
                  className={`relative w-full overflow-hidden rounded-2xl bg-[#f8fafc] ${
                    i === 0 ? "aspect-[16/8.2] p-3 sm:p-4" : "aspect-[4/3] p-2.5 sm:p-3"
                  }`}
                >
                  <img
                    src={resolveImageUrl(tile.image)}
                    alt={`${tile.model} ${tile.label}`}
                    className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.06]"
                  />
                </div>
                <div className="flex items-center justify-between px-2 pb-0.5 pt-2">
                  <div className="min-w-0">
                    <span className="block truncate font-display text-xs font-bold text-white group-hover:text-amber-200 sm:text-[13px]">
                      {tile.label}
                    </span>
                    <span className="block font-mono text-[10px] text-amber-300/95">
                      {tile.model}
                    </span>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-300" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Architectural KPI Ledger — Fits Cleanly Inside First Viewport! */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-4 sm:grid-cols-4 sm:gap-x-8">
          {[
            ["2010", "Trusted Since"],
            [String(totalMachines), "Machine Series"],
            [String(totalVariants), "Model Variants"],
            [`0${totalCategories}`, "Product Families"]
          ].map(([num, label], i) => (
            <div
              key={label}
              className="stagger-item"
              style={{ animationDelay: `${420 + i * 95}ms` }}
            >
              <div className="font-display text-2xl font-bold tracking-[-0.02em] text-amber-200 sm:text-3xl lg:text-[32px]">
                {num}
              </div>
              <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
