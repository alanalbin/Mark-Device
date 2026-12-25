"use client";

import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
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
    span: "col-span-2 aspect-[16/9]"
  },
  {
    id: "GDS210-10",
    catId: "premade",
    label: "Rotary Pouch",
    fallbackModel: "GDS210-10",
    fallbackImage: "/images/pdf/GDS210-10.jpg",
    span: "aspect-[4/3]"
  },
  {
    id: "WP-20",
    catId: "robotics",
    label: "Cobot Palletizer",
    fallbackModel: "WP-20",
    fallbackImage: "/images/pdf/WP-20.jpg",
    span: "aspect-[4/3]"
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
      className="relative z-10 bg-[#070b14]/20 py-8 text-white sm:py-10 lg:flex lg:min-h-[calc(100svh-72px)] lg:flex-col lg:justify-between lg:py-7"
    >
      <div className="mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-between px-4 sm:px-6">
        {/* Top Architectural Metadata Bar */}
        <div>
          <div className="eyebrow-slide flex flex-wrap items-center justify-between gap-2 pb-3 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400 sm:text-[11px]">
            <span className="inline-flex items-center gap-2 text-sky-200">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
              Mark Device · Since 2010
            </span>
            <span className="hidden italic tracking-[0.06em] normal-case text-slate-200 sm:inline">
              Pack your product as per your needs
            </span>
            <span className="text-sky-300">Import &amp; Export</span>
          </div>
          <div className="rule-draw h-[1px] w-full bg-gradient-to-r from-sky-400/50 via-white/15 to-transparent" />
        </div>

        {/* Main Split Hero: Brochure Brand Copy & Offices Left + Complete Turnkey Line Right */}
        <div className="my-auto grid items-center gap-8 py-6 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10 lg:py-4">
          {/* Left Column */}
          <div>
            <p className="headline-reveal font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-300 sm:text-xs">
              Mfg. &amp; Distr. · All Packaging &amp; Food Processing Machines
            </p>
            <h1 className="headline-reveal mt-2 font-display text-[clamp(28px,4.3vw,54px)] font-semibold leading-[1.04] tracking-[-0.035em]">
              <span className="text-slate-100">One-Stop Automatic </span>
              <span className="headline-shimmer font-bold">Packaging Solution Provider</span>{" "}
              <span className="text-sky-100/85">Since 2010.</span>
            </h1>

            <div className="rule-draw mt-3.5 h-[2px] w-20 rounded-full bg-gradient-to-r from-sky-400 to-blue-500" />

            <p className="headline-reveal-d1 mt-4 max-w-xl text-sm font-medium italic text-sky-100 sm:text-[15.5px]">
              “Pack your product as per your needs”
            </p>
            <div className="headline-reveal-d1 mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
              <span>Coding</span>
              <span className="text-sky-400">·</span>
              <span>Packaging</span>
              <span className="text-sky-400">·</span>
              <span>Conveying</span>
            </div>

            {/* Direct Brochure Office Directory (HO Kannur + Br Mangalore) */}
            <div className="headline-reveal-d2 mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-900/50 p-3.5 backdrop-blur-md">
                <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
                  Head Office (HO) · Kannur
                </div>
                <div className="space-y-1 text-[11.5px] leading-snug text-slate-200">
                  <div className="flex items-start gap-1.5">
                    <Phone className="mt-0.5 h-3 w-3 shrink-0 text-sky-400" />
                    <div className="flex flex-wrap gap-x-2 gap-y-0.5 font-mono text-[11px]">
                      <a href="tel:+919447690983" className="font-semibold text-white hover:text-sky-300">
                        +91 94476 90983
                      </a>
                      <a href="tel:+917907527226" className="text-slate-300 hover:text-sky-300">
                        +91 79075 27226
                      </a>
                      <a href="tel:+914972704245" className="text-slate-300 hover:text-sky-300">
                        +91 49727 04245
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="h-3 w-3 shrink-0 text-sky-400" />
                    <a href="mailto:markknr@gmail.com" className="font-mono text-[11px] text-sky-200 hover:text-white">
                      markknr@gmail.com
                    </a>
                  </div>
                  <div className="flex items-start gap-1.5 text-[11px] text-slate-300">
                    <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-sky-400" />
                    <span>CW 35-3960, Al-Noor Plaza, Bellard Road, Kannur, Kerala, India, Pin - 670 001</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-900/50 p-3.5 backdrop-blur-md">
                <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
                  Branch Office (Br) · Mangalore
                </div>
                <div className="space-y-1 text-[11.5px] leading-snug text-slate-200">
                  <div className="flex items-center gap-1.5">
                    <Phone className="h-3 w-3 shrink-0 text-sky-400" />
                    <a href="tel:+918606409992" className="font-mono text-[11px] font-semibold text-white hover:text-sky-300">
                      +91 86064 09992
                    </a>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="h-3 w-3 shrink-0 text-sky-400" />
                    <a href="mailto:markmnglr@gmail.com" className="font-mono text-[11px] text-sky-200 hover:text-white">
                      markmnglr@gmail.com
                    </a>
                  </div>
                  <div className="flex items-start gap-1.5 text-[11px] text-slate-300">
                    <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-sky-400" />
                    <span>Room No. 202, Arfa Mirage Towers, Morgans Gate, Jeepu, Mangalore, Pin - 575 002</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="headline-reveal-d3 mt-6 flex flex-wrap items-center gap-5">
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

          {/* Right Column: Complete Turnkey Line Hero + Authentic Studio Machine Mosaic */}
          <div className="space-y-3 sm:space-y-3.5">
            {/* Featured Turnkey Packaging Line Showcase */}
            <a
              href="#workflow"
              style={{ animationDelay: "160ms" }}
              className="stagger-item group block overflow-hidden rounded-3xl bg-slate-900/55 p-2 text-left shadow-card transition duration-300 hover:-translate-y-1 hover:bg-slate-900/75 sm:p-2.5"
            >
              <div className="machine-studio-bg relative aspect-[16/9.6] w-full overflow-hidden rounded-2xl p-2 sm:p-3">
                <img
                  src="/images/pdf/turnkey-line-hero.jpg"
                  alt="Mark Device Complete Automatic Packaging, Coding and Conveying Line"
                  className="machine-studio-img h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-between px-2 pb-0.5 pt-2">
                <div className="min-w-0">
                  <span className="block truncate font-display text-xs font-semibold text-white group-hover:text-sky-200 sm:text-[13.5px]">
                    Complete Automatic Packaging Line
                  </span>
                  <span className="block font-mono text-[10px] text-sky-300/90">
                    CODING · PACKAGING · CONVEYING
                  </span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-300" />
              </div>
            </a>

            {/* Supporting 3-Machine Authentic PDF Row */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {tiles.map((tile, i) => (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    if (tile.live && onInspectMachine) onInspectMachine(tile.live);
                    else onSelectCategory?.(tile.catId);
                  }}
                  style={{ animationDelay: `${260 + i * 90}ms` }}
                  className="stagger-item group relative overflow-hidden rounded-2xl bg-slate-900/55 p-1.5 text-left shadow-card transition duration-300 hover:-translate-y-0.5 hover:bg-slate-900/75 sm:p-2"
                >
                  <div className="machine-studio-bg relative aspect-[4/3] w-full overflow-hidden rounded-xl p-1.5 sm:p-2">
                    <img
                      src={resolveImageUrl(tile.image)}
                      alt={`${tile.model} ${tile.label}`}
                      className="machine-studio-img h-full w-full object-contain transition duration-500 group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 px-1 pb-0.5 pt-1.5">
                    <div className="min-w-0">
                      <span className="block truncate font-display text-[10px] font-semibold text-white group-hover:text-sky-200 sm:text-[11px]">
                        {tile.label}
                      </span>
                      <span className="block truncate font-mono text-[9px] text-sky-300/90">
                        {tile.model}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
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
              style={{ animationDelay: `${420 + i * 80}ms` }}
            >
              <div className="font-display text-2xl font-semibold tracking-[-0.03em] text-sky-100 sm:text-3xl lg:text-[32px]">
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
