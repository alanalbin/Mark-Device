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
      className="relative z-10 bg-[#070b14]/40 pb-12 pt-8 text-white sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-16"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        {/* Top Architectural Metadata Bar */}
        <div className="eyebrow-slide flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400 sm:text-[11px]">
          <span className="inline-flex items-center gap-2 text-slate-200">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            Mark Device · Est. 2010
          </span>
          <span className="hidden sm:inline">Kannur · Mangalore · www.markdevice.com</span>
          <span className="text-blue-300">Import &amp; Export</span>
        </div>

        {/* Commanding Editorial Headline */}
        <div className="py-10 sm:py-14 lg:py-16">
          <h1 className="headline-reveal max-w-5xl font-display text-[clamp(36px,7vw,82px)] font-semibold leading-[0.99] tracking-[-0.04em] text-white">
            Engineering{" "}
            <span className="headline-shimmer font-bold">Complete Packaging Lines</span>{" "}
            <span className="text-slate-300">for Modern Industry.</span>
          </h1>
        </div>

        {/* Two-Column Executive Statement + Hairline Capability Index */}
        <div className="grid gap-10 border-t border-white/10 pt-8 sm:pt-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          {/* Left: Authoritative Company Overview + Clean Actions */}
          <div className="headline-reveal-d1 flex flex-col justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-300">
                About the Company
              </p>
              <p className="mt-4 max-w-xl text-[15px] leading-[1.78] text-slate-200 sm:text-[17px]">
                <strong className="font-semibold text-white">MARK DEVICE</strong> is a dedicated
                importer and supplier of automatic packaging and food processing machinery serving
                manufacturers from our headquarters in{" "}
                <span className="text-white">Kannur, Kerala</span> and branch office in{" "}
                <span className="text-white">Mangalore</span>.
              </p>
              <p className="mt-4 max-w-xl text-sm leading-[1.75] text-slate-400 sm:text-[15px]">
                We deliver cohesive, turnkey production lines covering coding, primary wrapping,
                weighing, cartoning, case packing, and robotic palletizing — configured around your
                exact pouch formats, sanitation standards, and plant throughput.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5 sm:mt-10">
              <a
                href="#catalog"
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 text-sm font-semibold text-slate-950 shadow-card transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Explore Machinery
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="group inline-flex items-center gap-1.5 border-b border-white/30 pb-1 text-sm font-medium text-white transition hover:border-blue-400 hover:text-blue-200"
              >
                Request a Quote
                <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          {/* Right: Clean Hairline Core Divisions Index (zero boxes!) */}
          <div className="headline-reveal-d2">
            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Core Machinery Divisions
            </p>
            <div className="divide-y divide-white/10 border-t border-white/10">
              {CAPABILITIES.map((cap) => (
                <button
                  key={cap.num}
                  type="button"
                  onClick={() => onSelectCategory?.(cap.catId)}
                  className="group grid w-full grid-cols-[36px_1fr] items-start gap-3 py-4 text-left transition sm:grid-cols-[44px_1fr_auto] sm:items-center sm:py-5"
                >
                  <span className="font-mono text-xs font-semibold text-blue-400">{cap.num}</span>
                  <div>
                    <h2 className="font-display text-base font-semibold tracking-tight text-white transition group-hover:text-blue-200 sm:text-lg">
                      {cap.title}
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-400 sm:text-[13px]">
                      {cap.detail}
                    </p>
                  </div>
                  <ArrowUpRight className="hidden h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-300 sm:block" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Architectural KPI Ledger */}
        <div className="headline-reveal-d3 mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/10 pt-8 sm:mt-16 sm:grid-cols-4 sm:gap-x-8">
          {[
            ["2010", "Trusted Since"],
            [String(totalMachines), "Machine Series"],
            [String(totalVariants), "Model Variants"],
            [`0${totalCategories}`, "Product Families"]
          ].map(([num, label]) => (
            <div key={label}>
              <div className="font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl lg:text-[42px]">
                {num}
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400 sm:text-[11px]">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
