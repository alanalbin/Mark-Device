"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";

interface CompanyIntroProps {
  totalMachines: number;
  totalCategories: number;
  totalVariants: number;
  onSelectCategory?: (catId: string) => void;
}

const CAPABILITIES = [
  {
    num: "01",
    catId: "horizontal",
    title: "Primary Flow & VFFS",
    detail: "High-speed horizontal wrappers, biscuit feeders & vertical form-fill-seal units"
  },
  {
    num: "02",
    catId: "premade",
    title: "Premade Pouch & Vacuum",
    detail: "Rotary multi-station baggers for stand-up, zipper, spout & extended shelf-life packs"
  },
  {
    num: "03",
    catId: "robotics",
    title: "Cartoning & Robotics",
    detail: "Automatic cartoning, case erecting, dynamic sorting & cobot palletizing"
  },
  {
    num: "04",
    catId: "food",
    title: "Food Processing Systems",
    detail: "Precision dumpling, siumai, wonton forming & shrimp peeling machinery"
  }
];

export default function CompanyIntro({
  totalMachines,
  totalCategories,
  totalVariants,
  onSelectCategory
}: CompanyIntroProps) {
  return (
    <section
      id="about"
      aria-label="About Mark Device"
      className="relative z-10 bg-[#070b14]/38 py-8 text-white sm:py-10 lg:flex lg:min-h-[calc(100svh-72px)] lg:flex-col lg:justify-between lg:py-8"
    >
      <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-between px-4 sm:px-6">
        {/* Top Architectural Metadata Bar */}
        <div>
          <div className="eyebrow-slide flex flex-wrap items-center justify-between gap-2 pb-3 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400 sm:text-[11px]">
            <span className="inline-flex items-center gap-2 text-sky-200">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
              Mark Device · Est. 2010
            </span>
            <span className="hidden sm:inline">Kannur · Mangalore · www.markdevice.com</span>
            <span className="text-sky-300">Import &amp; Export</span>
          </div>
          <div className="rule-draw h-[1px] w-full bg-gradient-to-r from-sky-400/50 via-white/15 to-transparent" />
        </div>

        {/* Commanding Editorial Headline — Sized to Fit Cleanly Above the Fold */}
        <div className="py-5 sm:py-6 lg:py-5">
          <h1 className="headline-reveal max-w-5xl font-display text-[clamp(30px,4.8vw,62px)] font-semibold leading-[1.03] tracking-[-0.035em]">
            <span className="text-slate-100">Engineering </span>
            <span className="headline-shimmer font-bold">Complete Packaging Lines</span>{" "}
            <span className="text-sky-100/80">for Modern Industry.</span>
          </h1>
          <div className="rule-draw mt-4 h-[2px] w-20 rounded-full bg-gradient-to-r from-sky-400 to-blue-500" />
        </div>

        {/* Two-Column Executive Statement + Hairline Capability Index */}
        <div className="grid items-start gap-7 border-t border-white/10 pt-5 sm:pt-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 lg:pt-6">
          {/* Left: Authoritative Company Overview + Clean Actions */}
          <div className="headline-reveal-d1 flex flex-col justify-between">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-sky-300 sm:text-[11px]">
                About the Company
              </p>
              <p className="mt-3 max-w-xl text-sm leading-[1.7] text-slate-200 sm:text-[15.5px]">
                <strong className="font-semibold text-white">MARK DEVICE</strong> is a dedicated
                importer and supplier of automatic packaging and food processing machinery serving
                manufacturers from our headquarters in{" "}
                <span className="text-sky-200">Kannur, Kerala</span> and branch office in{" "}
                <span className="text-sky-200">Mangalore</span>.
              </p>
              <p className="mt-3 max-w-xl text-xs leading-[1.7] text-slate-400 sm:text-[14px]">
                We deliver cohesive, turnkey production lines covering coding, primary wrapping,
                weighing, cartoning, case packing, and robotic palletizing — configured around your
                exact pouch formats, sanitation standards, and plant throughput.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-5">
              <a
                href="#catalog"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-sky-400 px-6 text-sm font-semibold text-slate-950 shadow-card transition hover:-translate-y-0.5 hover:bg-sky-300"
              >
                Explore {totalMachines} Machines
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="group inline-flex items-center gap-1.5 border-b border-sky-300/40 pb-1 text-sm font-medium text-sky-100 transition hover:border-sky-300 hover:text-white"
              >
                Request a Quote
                <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* Right: Clean Hairline Core Divisions Index (Staggered Reveal, Zero Boxes) */}
          <div>
            <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400 sm:text-[11px]">
              Core Machinery Divisions
            </p>
            <div className="divide-y divide-white/10 border-t border-white/10">
              {CAPABILITIES.map((cap, i) => (
                <button
                  key={cap.num}
                  type="button"
                  onClick={() => onSelectCategory?.(cap.catId)}
                  style={{ animationDelay: `${220 + i * 90}ms` }}
                  className="stagger-item group grid w-full grid-cols-[34px_1fr] items-start gap-2.5 py-2.5 text-left transition sm:grid-cols-[40px_1fr_auto] sm:items-center sm:py-3"
                >
                  <span className="font-mono text-xs font-semibold text-sky-400">{cap.num}</span>
                  <div>
                    <h2 className="font-display text-[15px] font-semibold tracking-tight text-white transition group-hover:text-sky-300 sm:text-base">
                      {cap.title}
                    </h2>
                    <p className="text-[11.5px] leading-snug text-slate-400 sm:text-xs">
                      {cap.detail}
                    </p>
                  </div>
                  <ArrowUpRight className="hidden h-4 w-4 text-slate-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-300 sm:block" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Architectural KPI Ledger — Fits Cleanly Inside First Viewport! */}
        <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-5 sm:grid-cols-4 sm:gap-x-8 lg:mt-5 lg:pt-4">
          {[
            ["2010", "Trusted Since"],
            [String(totalMachines), "Machine Series"],
            [String(totalVariants), "Model Variants"],
            [`0${totalCategories}`, "Product Families"]
          ].map(([num, label], i) => (
            <div
              key={label}
              className="stagger-item"
              style={{ animationDelay: `${420 + i * 80}ms` }}
            >
              <div className="font-display text-2xl font-semibold tracking-[-0.03em] text-sky-100 sm:text-3xl lg:text-[34px]">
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
