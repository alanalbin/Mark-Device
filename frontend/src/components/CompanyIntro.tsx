"use client";

import { ArrowRight, Building2, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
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
      className="relative z-10 border-b border-white/10 bg-[#070b14]/45 py-12 text-white sm:py-16 lg:py-20"
    >
      <div className="mx-auto grid max-w-[1320px] items-center gap-8 px-4 sm:px-5 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        {/* Left: Executive Company Introduction */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/15 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-200 sm:text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            One-Stop Packaging Provider · Since 2010
          </span>

          <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[52px]">
            <span className="bg-gradient-to-b from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
              Complete Packaging Solutions for Modern Industry.
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            <strong className="font-semibold text-white">MARK DEVICE</strong> is a trusted importer and
            supplier of packaging and food processing machinery headquartered in Kannur, Kerala with a
            branch office in Mangalore. From high-speed horizontal flow wrappers and vertical VFFS
            systems to rotary premade pouch baggers, cartoning, case erecting, and collaborative
            palletizing robots — we deliver turnkey automatic packing lines tailored to your product,
            output, and factory floor.
          </p>

          {/* Verified Core Highlights */}
          <div className="mt-5 flex flex-wrap gap-2">
            {[
              "Import & Export Machinery",
              "Coding · Packaging · Conveying",
              "304 Stainless Options",
              "End-to-End Line Integration"
            ].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/65 px-3 py-1.5 text-xs font-medium text-slate-200"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-400" />
                {item}
              </span>
            ))}
          </div>

          {/* Primary CTAs */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#catalog"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-bold text-white shadow-lg transition hover:bg-blue-500"
            >
              Explore {totalMachines} Machines
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#contact"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-semibold text-slate-100 transition hover:bg-white/15"
            >
              Request a Quote
            </a>
          </div>
        </div>

        {/* Right: Clean Smoked-Glass Company Profile Card */}
        <div className="rounded-3xl border border-white/15 bg-slate-900/75 p-5 shadow-card sm:p-7">
          <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
            <img
              src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
              alt="MARK DEVICE Complete Packaging Solution"
              className="h-9 w-auto object-contain sm:h-11"
            />
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Est. 2010
            </span>
          </div>

          {/* 4 Verified KPI Tiles */}
          <div className="grid grid-cols-2 gap-3">
            {[
              [String(totalMachines), "Machine Series"],
              [String(totalVariants), "Model Variants"],
              [String(totalCategories), "Product Families"],
              ["2 Offices", "Kannur & Mangalore"]
            ].map(([val, label]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-slate-950/55 p-3.5 sm:p-4"
              >
                <div className="font-display text-xl font-extrabold text-white sm:text-2xl">
                  {val}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-slate-400">{label}</div>
              </div>
            ))}
          </div>

          {/* Compact Office Presence */}
          <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
              <span>
                <strong className="text-white">HO:</strong> Bellard Road, Kannur, Kerala - 670 001
              </span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
              <span>
                <strong className="text-white">Br:</strong> Morgans Gate, Jeepu, Mangalore - 575 002
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
