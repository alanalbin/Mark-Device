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
      className="relative z-10 overflow-x-clip bg-white text-[#0f172a] shadow-[0_24px_70px_rgba(2,6,23,0.45)] lg:flex lg:min-h-[calc(100svh-72px)] lg:flex-col"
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
      <div className="relative h-12 overflow-hidden bg-gradient-to-r from-[#0f296b] to-[#1d4ed8] lg:hidden" aria-hidden="true">
        <div
          className="absolute inset-0 bg-[#dbeafe]"
          style={{ clipPath: "polygon(62% 0, 100% 0, 100% 100%, 48% 100%)" }}
        />
        <div className="relative z-10 flex h-full items-center justify-between px-4">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white">
            Since 2010
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-[#0f296b]">
            Import &amp; Export
          </span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-between">
        <div className="grid flex-1 items-center gap-8 px-4 pb-8 pt-6 sm:px-7 lg:grid-cols-[0.94fr_1.06fr] lg:gap-10 lg:px-10 lg:pb-10 lg:pt-8">
          {/* ================= LEFT COLUMN: STRONG COMPANY INTRODUCTION (NO ADDRESS/EMAIL) ================= */}
          <div className="lg:pt-14">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1d4ed8]/20 bg-[#eff6ff] px-3.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#1d4ed8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
              Mark Device · Est. 2010
            </div>

            <h1 className="headline-reveal mt-4 font-display text-[clamp(30px,4.2vw,52px)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0f172a]">
              One-Stop Automatic{" "}
              <span className="headline-shimmer">Packaging Solution</span>{" "}
              Provider.
            </h1>

            <p className="headline-reveal-d1 mt-2 font-script text-[26px] font-bold leading-snug text-[#1d4ed8] sm:text-[30px]">
              “Pack your product as per your needs”
            </p>

            <p className="headline-reveal-d1 mt-4 max-w-xl text-sm leading-[1.72] text-[#334155] sm:text-[15px]">
              Since 2010, <strong className="font-semibold text-[#0f296b]">MARK DEVICE</strong> has
              been a trusted manufacturer, distributor, importer, and exporter of automatic
              packaging and food processing machinery. We partner with food, FMCG, spice,
              bakery, dairy, and industrial brands to engineer reliable, high-throughput production
              lines tailored to each product, pouch format, and factory footprint.
            </p>

            {/* Core Pillars */}
            <div className="headline-reveal-d2 mt-5 flex flex-wrap items-center gap-2">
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
                  className="group inline-flex items-center gap-1.5 rounded-full border border-[#1d4ed8]/20 bg-[#eff6ff] px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#0f296b] transition hover:border-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white"
                >
                  <Check className="h-3.5 w-3.5 text-[#2563eb] group-hover:text-white" />
                  {label}
                </button>
              ))}
            </div>

            {/* 4 Key Company Strengths */}
            <div className="headline-reveal-d2 mt-6 grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#dbeafe] bg-white/90 p-3 shadow-[0_6px_20px_rgba(15,41,107,0.05)]">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f296b] to-[#2563eb] text-white shadow-sm">
                  <Layers className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[13px] font-bold text-[#0f172a]">Complete Turnkey Lines</div>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-[#475569]">Primary wrapping, weighing, coding, cartoning, case packing &amp; palletizing.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#dbeafe] bg-white/90 p-3 shadow-[0_6px_20px_rgba(15,41,107,0.05)]">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f296b] to-[#2563eb] text-white shadow-sm">
                  <Globe className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[13px] font-bold text-[#0f172a]">Import &amp; Export Specialist</div>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-[#475569]">Global sourcing of precision automatic packaging &amp; food processing machinery.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#dbeafe] bg-white/90 p-3 shadow-[0_6px_20px_rgba(15,41,107,0.05)]">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f296b] to-[#2563eb] text-white shadow-sm">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[13px] font-bold text-[#0f172a]">Food-Grade Build</div>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-[#475569]">Stainless steel hygiene standards engineered for long-shift reliability.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#dbeafe] bg-white/90 p-3 shadow-[0_6px_20px_rgba(15,41,107,0.05)]">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f296b] to-[#2563eb] text-white shadow-sm">
                  <Wrench className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-[13px] font-bold text-[#0f172a]">End-to-End Support</div>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-[#475569]">Line configuration, installation guidance, commissioning &amp; spares support.</p>
                </div>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="headline-reveal-d3 mt-6 flex flex-wrap items-center gap-3.5">
              <a
                href="#catalog"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#0f296b] via-[#1d4ed8] to-[#2563eb] px-6 text-sm font-bold text-white shadow-[0_10px_26px_rgba(29,78,216,0.34)] transition hover:-translate-y-0.5 hover:brightness-110"
              >
                Explore {totalMachines} Machines
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#workflow"
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#1d4ed8]/35 bg-white px-5 text-sm font-semibold text-[#1d4ed8] transition hover:bg-[#eff6ff]"
              >
                View 7-Step Line
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: OFFICIAL LOGO + COMPLETE TURNKEY LINE ================= */}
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
            <div className="relative">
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

            {/* Crisp KPI Strip below the Packaging Line */}
            <div className="relative z-10 mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#dbeafe] bg-[#f8fbff]/95 p-4 shadow-[0_8px_28px_rgba(15,41,107,0.06)] sm:grid-cols-4">
              {[
                ["2010", "Trusted Since"],
                [String(totalMachines), "Machine Series"],
                [String(totalVariants), "Model Variants"],
                [`0${totalCategories}`, "Product Families"]
              ].map(([num, label]) => (
                <div key={label} className="text-center sm:text-left">
                  <div className="font-display text-2xl font-bold tracking-[-0.03em] text-[#0f296b]">
                    {num}
                  </div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#475569]">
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
