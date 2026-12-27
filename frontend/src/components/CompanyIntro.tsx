"use client";

import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone, Smartphone } from "lucide-react";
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
      aria-label="Mark Device Complete Packaging Solution"
      className="relative z-10 overflow-x-clip bg-white text-[#2b211c] shadow-[0_24px_70px_rgba(2,6,23,0.45)] lg:min-h-[calc(100svh-72px)] lg:flex lg:flex-col"
    >
      {/* Signature Brochure Geometric Shapes (Desktop Layer) */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block" aria-hidden="true">
        {/* Top-center soft peach diagonal wedge */}
        <div
          className="absolute inset-0 bg-[#f6c4a2]"
          style={{ clipPath: "polygon(0 0, 65% 0, 53% 21%, 0 21%)" }}
        />
        {/* Left vertical soft peach contact sidebar angled at top */}
        <div
          className="absolute bottom-0 left-0 top-0 w-[25.5%] bg-[#f6c4a2]"
          style={{ clipPath: "polygon(0 46%, 100% 34%, 100% 100%, 0 100%)" }}
        />
        {/* Bold burnt-orange top-left diagonal hero slash */}
        <div
          className="absolute inset-0 bg-[#ea671f]"
          style={{ clipPath: "polygon(0 0, 49.5% 0, 52.8% 21%, 25.5% 21%, 25.5% 43.5%, 0 53.5%)" }}
        />
        {/* Bottom-left diagonal burnt-orange accent wedge */}
        <div
          className="absolute bottom-0 left-0 h-[58px] w-[65%] bg-[#ea671f]"
          style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}
        />
        <div
          className="absolute bottom-0 left-0 h-[58px] w-[42.5%] bg-[#f6c4a2]"
          style={{ clipPath: "polygon(0 0, 100% 0, 95% 100%, 0 100%)" }}
        />
      </div>

      {/* Mobile Top Geometric Accent Bar */}
      <div className="relative h-14 overflow-hidden bg-[#ea671f] lg:hidden" aria-hidden="true">
        <div
          className="absolute inset-0 bg-[#f6c4a2]"
          style={{ clipPath: "polygon(64% 0, 100% 0, 100% 100%, 48% 100%)" }}
        />
        <div className="relative z-10 flex h-full items-center justify-between px-4">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white">
            Since 2010
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#2b211c]">
            Import &amp; Export
          </span>
        </div>
      </div>

      {/* Main Front Page Canvas */}
      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col justify-between">
        <div className="grid flex-1 lg:grid-cols-[25.5%_74.5%]">
          {/* ================= LEFT PEACH CONTACT SIDEBAR ================= */}
          <aside className="order-2 flex flex-col justify-end bg-[#f6c4a2] px-5 py-7 text-[#2b211c] sm:px-7 lg:order-1 lg:bg-transparent lg:pb-10 lg:pl-7 lg:pr-5 lg:pt-48">
            <div className="space-y-4">
              {/* Head Office (HO) — Kannur */}
              <div className="space-y-2.5 text-[12.5px] leading-snug sm:text-[13px]">
                <a
                  href="tel:+919447690983"
                  className="group flex items-center gap-2.5 font-medium transition hover:text-[#ea671f]"
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ea671f] text-white shadow-sm transition group-hover:scale-105">
                    <Smartphone className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-semibold tracking-[0.01em]">+91 94476 90983</span>
                </a>

                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ea671f] text-white shadow-sm">
                    <Phone className="h-3.5 w-3.5" />
                  </span>
                  <div className="flex flex-wrap gap-x-1.5 gap-y-0.5 font-medium">
                    <a href="tel:+917907527226" className="hover:text-[#ea671f]">
                      +91 79075 27226,
                    </a>
                    <a href="tel:+914972704245" className="hover:text-[#ea671f]">
                      +91 49727 04245
                    </a>
                  </div>
                </div>

                <a
                  href="mailto:markknr@gmail.com"
                  className="group flex items-center gap-2.5 font-medium transition hover:text-[#ea671f]"
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ea671f] text-white shadow-sm transition group-hover:scale-105">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  <span>markknr@gmail.com</span>
                </a>

                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ea671f] text-white shadow-sm">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-[12px] leading-[1.4] text-[#3a2d26]">
                    (HO) CW 35-3960, Al-Noor Plaza, Bellard Road, Kannur, Kerala, India, Pin - 670 001
                  </p>
                </div>
              </div>

              <div className="h-px w-full bg-[#ea671f]/25" />

              {/* Branch Office (Br) — Mangalore */}
              <div className="space-y-2.5 text-[12.5px] leading-snug sm:text-[13px]">
                <a
                  href="tel:+918606409992"
                  className="group flex items-center gap-2.5 font-medium transition hover:text-[#ea671f]"
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ea671f] text-white shadow-sm transition group-hover:scale-105">
                    <Phone className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-semibold">+91 86064 09992</span>
                </a>

                <a
                  href="mailto:markmnglr@gmail.com"
                  className="group flex items-center gap-2.5 font-medium transition hover:text-[#ea671f]"
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ea671f] text-white shadow-sm transition group-hover:scale-105">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  <span>markmnglr@gmail.com</span>
                </a>

                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ea671f] text-white shadow-sm">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-[12px] leading-[1.4] text-[#3a2d26]">
                    (Br) Room No. 202, Arfa Mirage Towers, Morgans Gate, Jeepu, Mangalore, Pin - 575 002
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* ================= RIGHT MAIN WHITE CANVAS ================= */}
          <div className="order-1 relative flex flex-col justify-between bg-white px-4 pb-6 pt-5 sm:px-7 lg:order-2 lg:bg-transparent lg:pb-16 lg:pl-6 lg:pr-10 lg:pt-7">
            {/* Top-Right Official Blue Mark Device Logo (Desktop) */}
            <div className="hidden items-start justify-end lg:flex">
              <img
                src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
                alt="MARK DEVICE — Complete Packaging Solution"
                className="h-[68px] w-auto object-contain drop-shadow-[0_10px_22px_rgba(29,78,216,0.22)] xl:h-[76px]"
              />
            </div>

            {/* Center Turnkey Line Artwork + Brochure Orange Tint Accent Band */}
            <div className="relative my-2 flex-1 lg:-mt-8">
              {/* Warm soft-peach rounded-left accent panel behind right conveyor section */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 bottom-[22%] top-[41%] hidden w-[56%] rounded-l-3xl bg-[#ea671f]/[0.20] sm:-right-7 lg:-right-10 lg:block"
              />

              {/* Cursive Warm Orange Slogan right above right conveyor line */}
              <p className="relative z-10 mb-1 text-center font-script text-[24px] font-bold leading-tight text-[#d9611e] sm:text-[28px] lg:absolute lg:right-0 lg:top-[32%] lg:mb-0 lg:text-right lg:text-[34px] xl:text-[38px]">
                Pack your product as per your needs
              </p>

              {/* Floating Cleaned Isometric Complete Packaging Line */}
              <a
                href="#workflow"
                className="group relative z-10 mx-auto block max-w-[960px] lg:ml-auto lg:mr-2"
                aria-label="Explore the complete automatic packaging line"
              >
                <img
                  src="/images/pdf/turnkey-line-hero.jpg"
                  alt="Mark Device Complete Automatic Packaging, Coding and Conveying Line"
                  className="mx-auto h-auto w-full object-contain mix-blend-multiply transition duration-500 group-hover:scale-[1.015] lg:w-[95%]"
                />
              </a>
            </div>

            {/* Bottom Row on White Canvas: ONE-STOP stack Left + CTAs + CODING/PACKAGING/CONVEYING Right */}
            <div className="relative z-10 mt-2 flex flex-col justify-between gap-5 sm:flex-row sm:items-end lg:-mt-28 lg:pl-4 xl:-mt-32">
              {/* Stacked Orange Brand Statement */}
              <div>
                <h1 className="font-display text-[20px] font-medium uppercase leading-[1.18] tracking-[0.14em] text-[#d46d34] sm:text-[23px] xl:text-[26px]">
                  <span className="block">ONE - STOP</span>
                  <span className="block">AUTOMATIC</span>
                  <span className="block">PACKAGING</span>
                  <span className="block">SOLUTION</span>
                  <span className="block">PROVIDER</span>
                  <span className="block font-semibold text-[#ea671f]">SINCE 2010</span>
                </h1>

                {/* Clean Interactive CTAs */}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a
                    href="#catalog"
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-[#ea671f] px-5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_8px_20px_rgba(234,103,31,0.32)] transition hover:-translate-y-0.5 hover:bg-[#d55816] sm:text-[13px]"
                  >
                    Explore {totalMachines} Machines
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#ea671f]/45 bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#ea671f] transition hover:bg-[#ea671f]/10 sm:text-[13px]"
                  >
                    Request Quote
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Stacked Gray Pillars + Subtle Stats */}
              <div className="text-left sm:text-right">
                <div className="font-display text-[22px] font-medium uppercase leading-[1.16] tracking-[0.12em] text-[#787573] sm:text-[25px] xl:text-[28px]">
                  <button
                    type="button"
                    onClick={() => onSelectCategory?.("cartoning")}
                    className="block w-full text-left transition hover:text-[#ea671f] sm:text-right"
                  >
                    CODING
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectCategory?.("horizontal")}
                    className="block w-full text-left transition hover:text-[#ea671f] sm:text-right"
                  >
                    PACKAGING
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      document.getElementById("workflow")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="block w-full text-left transition hover:text-[#ea671f] sm:text-right"
                  >
                    CONVEYING
                  </button>
                </div>
                <p className="mt-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9b8d83]">
                  {totalMachines} Series · {totalVariants} Variants · 0{totalCategories} Families
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Brochure Strip */}
        <div className="relative z-10 flex flex-col justify-between bg-[#f6c4a2] px-5 py-3 text-center text-[#2b211c] sm:flex-row sm:items-center sm:px-7 sm:text-left lg:h-[58px] lg:bg-transparent lg:py-0">
          <div className="flex flex-col items-center sm:w-[40%] sm:items-center">
            <div className="flex w-full max-w-[290px] items-center gap-2 text-[11.5px] font-bold tracking-[0.04em] text-[#2b211c]">
              <span className="h-px flex-1 bg-[#2b211c]/40" />
              <span>Import &amp; Export</span>
              <span className="h-px flex-1 bg-[#2b211c]/40" />
            </div>
            <p className="text-[11px] font-medium text-[#3a2d26] sm:text-[11.5px]">
              Mfg. &amp; Distr. All Packaging &amp; Food Processing Machine
            </p>
          </div>
          <div className="mt-1 hidden items-center gap-6 pr-6 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#787573] lg:flex">
            <span>www.markdevice.com</span>
            <span className="text-[#ea671f]">Since 2010</span>
          </div>
        </div>
      </div>
    </section>
  );
}
