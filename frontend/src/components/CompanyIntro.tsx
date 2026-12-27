"use client";

import { ArrowRight, ArrowUpRight, Check, Globe, Layers, ShieldCheck, Wrench } from "lucide-react";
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
      className="relative z-10 overflow-hidden bg-white text-[#0f172a] lg:flex lg:min-h-[calc(100svh-72px)] lg:flex-col lg:shadow-[0_24px_70px_rgba(2,6,23,0.45)]"
    >
      {/* Signature Brochure-Inspired Geometric Panels in Mark Device Royal Blue & Ice Blue */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block" aria-hidden="true">
        {/* Soft ice-blue top-center diagonal wedge */}
        <div
          className="absolute inset-0 bg-[#dbeafe]"
          style={{ clipPath: "polygon(0 0, 56% 0, 44% 18%, 0 18%)" }}
        />
        {/* Soft ice-blue subtle bottom-left geometric sweep */}
        <div
          className="absolute bottom-0 left-0 top-0 w-[44%] bg-[#eff6ff]"
          style={{ clipPath: "polygon(0 68%, 100% 82%, 100% 100%, 0 100%)" }}
        />
        {/* Bold royal-blue diagonal corner accent (matches brand logo) */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#0f296b] via-[#1d4ed8] to-[#2563eb]"
          style={{ clipPath: "polygon(0 0, 40% 0, 34% 11%, 0 21%)" }}
        />
        {/* Thin sky-cyan accent hairline */}
        <div
          className="absolute inset-0 bg-[#38bdf8]/70"
          style={{ clipPath: "polygon(0 21%, 34% 11%, 34.4% 11.7%, 0 21.8%)" }}
        />
        {/* Bottom-left royal blue architectural band */}
        <div
          className="absolute bottom-0 left-0 h-[56px] w-[58%] bg-gradient-to-r from-[#0f296b] to-[#1d4ed8]"
          style={{ clipPath: "polygon(0 0, 100% 0, 96% 100%, 0 100%)" }}
        />
        <div
          className="absolute bottom-0 left-0 h-[56px] w-[39%] bg-[#dbeafe]"
          style={{ clipPath: "polygon(0 0, 100% 0, 95% 100%, 0 100%)" }}
        />
      </div>

      {/* Mobile Top Brand Geometric Strip */}
      <div className="relative h-10 overflow-hidden bg-gradient-to-r from-[#0f296b] to-[#1d4ed8] lg:hidden" aria-hidden="true">
        <div
          className="absolute inset-0 bg-[#dbeafe]"
          style={{ clipPath: "polygon(60% 0, 100% 0, 100% 100%, 46% 100%)" }}
        />
        <div className="relative z-10 flex h-full items-center justify-between px-4">
          <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-white">
            Mark Device · Since 2010
          </span>
          <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#0f296b]">
            Import &amp; Export
          </span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-between">
        <div className="grid flex-1 items-center gap-5 px-4 pb-6 pt-4 sm:gap-7 sm:px-7 sm:pt-6 lg:grid-cols-[0.94fr_1.06fr] lg:gap-10 lg:px-10 lg:pb-10 lg:pt-8">
          {/* ================= LEFT COLUMN: STRONG COMPANY INTRODUCTION (NO ADDRESS/EMAIL) ================= */}
          <div className="lg:pt-14">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1d4ed8]/20 bg-[#eff6ff] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#1d4ed8] sm:px-3.5 sm:text-[10.5px]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
              Complete Packaging Solution
            </div>

            <h1 className="headline-reveal mt-3 font-display text-[clamp(26px,7.2vw,52px)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0f172a] sm:mt-4">
              One-Stop Automatic{" "}
              <span className="headline-shimmer">Packaging Solution</span>{" "}
              Provider.
            </h1>

            <p className="headline-reveal-d1 mt-1.5 font-script text-[23px] font-bold leading-snug text-[#1d4ed8] sm:mt-2 sm:text-[30px]">
              “Pack your product as per your needs”
            </p>

            {/* Mobile-only Hero Line Visual right inside Screen 1! */}
            <a
              href="#workflow"
              aria-label="Explore the complete automatic packaging line"
              className="relative my-3 block overflow-hidden rounded-2xl border border-[#dbeafe] bg-gradient-to-br from-white via-white to-[#eff6ff] p-2 lg:hidden"
            >
              <img
                src="/images/pdf/turnkey-line-hero.jpg"
                alt="Mark Device Complete Automatic Packaging, Coding and Conveying Line"
                className="mx-auto h-auto w-full object-contain mix-blend-multiply"
              />
            </a>

            <p className="headline-reveal-d1 mt-2 max-w-xl text-[13.5px] leading-[1.62] text-[#334155] sm:mt-4 sm:text-[15px] sm:leading-[1.72]">
              Since 2010, <strong className="font-semibold text-[#0f296b]">MARK DEVICE</strong> has
              been a trusted manufacturer, distributor, importer, and exporter of automatic
              packaging and food processing machinery — engineering high-throughput lines tailored
              to your product, pouch format, and factory footprint.
            </p>

            {/* Core Pillars */}
            <div className="headline-reveal-d2 mt-4 flex flex-wrap items-center gap-2 sm:mt-5">
              {[
                ["CODING", "cartoning"],
                ["PACKAGING", "horizontal"],
                ["CONVEYING", "workflow"]
              ].map(([label, target]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (target === "workflow") {
                      document.getElementById("workflow")?.scrollIntoView({ behavior: "smooth" });
                    } else {
                      onSelectCategory?.(target);
                    }
                  }}
                  className="group inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#1d4ed8]/20 bg-[#eff6ff] px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.13em] text-[#0f296b] transition active:scale-[0.97] hover:border-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white sm:px-3.5 sm:py-1.5 sm:text-[11px]"
                >
                  <Check className="h-3.5 w-3.5 text-[#2563eb] group-hover:text-white" />
                  {label}
                </button>
              ))}
            </div>

            {/* Primary CTAs (Right above the fold on mobile too!) */}
            <div className="headline-reveal-d3 mt-4 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
              <a
                href="#catalog"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#0f296b] via-[#1d4ed8] to-[#2563eb] px-4 text-[13px] font-bold text-white shadow-[0_8px_22px_rgba(29,78,216,0.3)] transition active:scale-[0.98] hover:-translate-y-0.5 hover:brightness-110 sm:gap-2 sm:px-6 sm:text-sm"
              >
                <span className="truncate">Explore {totalMachines}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </a>
              <a
                href="#workflow"
                className="inline-flex h-11 items-center justify-center gap-1 rounded-full border border-[#1d4ed8]/35 bg-white px-4 text-[13px] font-semibold text-[#1d4ed8] transition active:scale-[0.98] hover:bg-[#eff6ff] sm:gap-1.5 sm:px-5 sm:text-sm"
              >
                <span className="truncate">7-Step Line</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </a>
            </div>

            {/* 4 Key Company Strengths (Compact 2×2 on mobile, roomy on desktop) */}
            <div className="headline-reveal-d2 mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-3">
              <div className="flex flex-col gap-2 rounded-2xl border border-[#dbeafe] bg-white/95 p-3 shadow-[0_4px_14px_rgba(15,41,107,0.04)] sm:flex-row sm:items-start sm:gap-2.5">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0f296b] to-[#2563eb] text-white sm:mt-0.5 sm:h-8 sm:w-8 sm:rounded-xl">
                  <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[12px] font-bold leading-tight text-[#0f172a] sm:text-[13px]">Complete Turnkey Lines</div>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-[#475569] sm:text-[11.5px]">Wrapping, weighing, coding, cartoning &amp; palletizing.</p>
                </div>
              </div>
              <div className="flex flex-col gap-2 rounded-2xl border border-[#dbeafe] bg-white/95 p-3 shadow-[0_4px_14px_rgba(15,41,107,0.04)] sm:flex-row sm:items-start sm:gap-2.5">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0f296b] to-[#2563eb] text-white sm:mt-0.5 sm:h-8 sm:w-8 sm:rounded-xl">
                  <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[12px] font-bold leading-tight text-[#0f172a] sm:text-[13px]">Import &amp; Export</div>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-[#475569] sm:text-[11.5px]">Global sourcing of packaging &amp; food machinery.</p>
                </div>
              </div>
              <div className="flex flex-col gap-2 rounded-2xl border border-[#dbeafe] bg-white/95 p-3 shadow-[0_4px_14px_rgba(15,41,107,0.04)] sm:flex-row sm:items-start sm:gap-2.5">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0f296b] to-[#2563eb] text-white sm:mt-0.5 sm:h-8 sm:w-8 sm:rounded-xl">
                  <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[12px] font-bold leading-tight text-[#0f172a] sm:text-[13px]">Food-Grade Build</div>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-[#475569] sm:text-[11.5px]">Stainless hygiene built for long-shift reliability.</p>
                </div>
              </div>
              <div className="flex flex-col gap-2 rounded-2xl border border-[#dbeafe] bg-white/95 p-3 shadow-[0_4px_14px_rgba(15,41,107,0.04)] sm:flex-row sm:items-start sm:gap-2.5">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0f296b] to-[#2563eb] text-white sm:mt-0.5 sm:h-8 sm:w-8 sm:rounded-xl">
                  <Wrench className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[12px] font-bold leading-tight text-[#0f172a] sm:text-[13px]">End-to-End Support</div>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-[#475569] sm:text-[11.5px]">Setup, commissioning &amp; spares support.</p>
                </div>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: OFFICIAL LOGO + COMPLETE TURNKEY LINE (DESKTOP) ================= */}
          <div className="relative flex flex-col justify-between">
            {/* Top-right Mark Device official logo (desktop) */}
            <div className="hidden items-center justify-end pb-3 lg:flex">
              <img
                src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
                alt="MARK DEVICE — Complete Packaging Solution"
                className="h-[64px] w-auto object-contain drop-shadow-[0_10px_22px_rgba(29,78,216,0.22)] xl:h-[72px]"
              />
            </div>

            {/* Crisp white stage with subtle royal-blue rounded-left tint behind the right conveyor */}
            <div className="relative hidden lg:block">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 bottom-[16%] top-[40%] hidden w-[56%] rounded-l-3xl bg-gradient-to-r from-[#dbeafe]/85 via-[#bfdbfe]/65 to-[#93c5fd]/45 sm:-right-7 lg:-right-10 lg:block"
              />
              <a
                href="#workflow"
                aria-label="Explore the complete automatic packaging line"
                className="group relative z-10 block"
              >
                <img
                  src="/images/pdf/turnkey-line-hero.jpg"
                  alt="Mark Device Complete Automatic Packaging, Coding and Conveying Line"
                  className="mx-auto h-auto w-full object-contain mix-blend-multiply transition duration-500 group-hover:scale-[1.015]"
                />
              </a>
            </div>

            {/* Crisp KPI Strip */}
            <div className="relative z-10 grid grid-cols-4 gap-2 rounded-2xl border border-[#dbeafe] bg-[#f8fbff]/95 px-2.5 py-3 shadow-[0_6px_20px_rgba(15,41,107,0.05)] sm:gap-3 sm:p-4 lg:mt-5">
              {[
                ["2010", "Since"],
                [String(totalMachines), "Series"],
                [String(totalVariants), "Variants"],
                [`0${totalCategories}`, "Families"]
              ].map(([num, label]) => (
                <div key={label} className="text-center sm:text-left">
                  <div className="font-display text-[19px] font-bold tracking-[-0.03em] text-[#0f296b] sm:text-2xl">
                    {num}
                  </div>
                  <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#475569] sm:text-[10px] sm:tracking-[0.14em]">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Architectural Brand Strip */}
        <div className="relative z-10 flex flex-col items-center justify-between gap-1 bg-[#dbeafe] px-5 py-3 text-center sm:flex-row sm:px-7 sm:text-left lg:h-[56px] lg:bg-transparent lg:px-10 lg:py-0">
          <div className="flex flex-col items-center sm:w-[38%] sm:items-start">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0f296b]">
              Import &amp; Export
            </span>
            <p className="text-[11px] font-medium text-[#334155]">
              Mfg. &amp; Distr. All Packaging &amp; Food Processing Machines
            </p>
          </div>
          <div className="hidden items-center gap-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#1d4ed8] lg:flex">
            <span>Coding</span>
            <span className="text-[#93c5fd]">·</span>
            <span>Packaging</span>
            <span className="text-[#93c5fd]">·</span>
            <span>Conveying</span>
          </div>
        </div>
      </div>
    </section>
  );
}
