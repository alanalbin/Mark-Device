"use client";

import { ArrowRight, Building2, MapPin } from "lucide-react";
import { resolveImageUrl } from "@/lib/api";

interface CompanyIntroProps {
  totalMachines: number;
  totalCategories: number;
  totalVariants: number;
}

export default function CompanyIntro({
  totalMachines,
  totalCategories,
  totalVariants
}: CompanyIntroProps) {
  return (
    <section
      id="about"
      aria-label="About Mark Device"
      className="relative z-10 bg-[#070b14]/35 py-14 text-white sm:py-20 lg:py-24"
    >
      <div className="mx-auto grid max-w-[1320px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.18fr_0.82fr] lg:gap-14">
        {/* Left: Editorial Company Introduction (borderless, architectural) */}
        <div>
          <p className="eyebrow-slide inline-flex items-center gap-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-blue-300">
            <span className="h-[1px] w-7 bg-blue-400" />
            One-Stop Packaging Provider · Since 2010
          </p>

          <h1 className="headline-reveal mt-5 font-display text-[clamp(34px,5.8vw,62px)] font-bold leading-[1.03] tracking-[-0.03em]">
            <span className="headline-shimmer block">Complete Packaging</span>
            <span className="block text-white">Solutions for Modern</span>
            <span className="block text-slate-300">Industry.</span>
          </h1>

          <p className="headline-reveal-d1 mt-6 max-w-xl text-sm leading-[1.7] text-slate-300 sm:text-[16px]">
            <strong className="font-semibold text-white">MARK DEVICE</strong> is an importer and
            supplier of packaging and food processing machinery headquartered in Kannur, Kerala with
            a branch office in Mangalore — delivering turnkey automatic packing lines tailored to
            your product, output, and factory floor.
          </p>

          {/* Clean Borderless Inline Capabilities */}
          <div className="headline-reveal-d2 mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-300">
            {[
              "Import & Export Machinery",
              "Coding · Packaging · Conveying",
              "304 Stainless Options",
              "Turnkey Integration"
            ].map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-blue-400" />
                {item}
              </span>
            ))}
          </div>

          {/* Primary CTAs (clean solid & ghost, no heavy box borders) */}
          <div className="headline-reveal-d3 mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#catalog"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-slate-950 shadow-card transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Explore {totalMachines} Machines
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#contact"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white/[0.08] px-7 text-sm font-medium text-white transition hover:bg-white/[0.15]"
            >
              Request a Quote
            </a>
          </div>
        </div>

        {/* Right: Borderless Tonal Company Profile Block */}
        <div className="headline-reveal-d2 rounded-3xl bg-slate-900/60 p-6 shadow-card sm:p-8">
          <div className="mb-6 flex items-center justify-between pb-5 border-b border-white/[0.08]">
            <img
              src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
              alt="MARK DEVICE Complete Packaging Solution"
              className="h-10 w-auto object-contain sm:h-11"
            />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-300">
              Est. 2010
            </span>
          </div>

          {/* Clean Divider-Based KPI Grid (zero boxed borders!) */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-5">
            {[
              [String(totalMachines), "Machine Series"],
              [String(totalVariants), "Model Variants"],
              [String(totalCategories), "Product Families"],
              ["02", "India Offices"]
            ].map(([val, label]) => (
              <div key={label} className="pt-1">
                <div className="font-display text-3xl font-bold tracking-tight text-white sm:text-[34px]">
                  {val}
                </div>
                <div className="mt-0.5 text-xs font-medium text-slate-400">{label}</div>
              </div>
            ))}
          </div>

          {/* Subtle Office Presence */}
          <div className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 text-xs leading-relaxed text-slate-300">
            <div className="flex items-start gap-2.5">
              <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
              <span>
                <strong className="font-semibold text-white">HO:</strong> Bellard Road, Kannur, Kerala - 670 001
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
              <span>
                <strong className="font-semibold text-white">Br:</strong> Morgans Gate, Jeepu, Mangalore - 575 002
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
