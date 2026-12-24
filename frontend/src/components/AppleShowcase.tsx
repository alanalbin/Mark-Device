"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Gauge, Layers, ShieldCheck } from "lucide-react";
import type { Machine } from "@/lib/types";
import { resolveImageUrl } from "@/lib/api";

interface ShowcaseSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  model: string;
  image: string;
  calloutTop: { label: string; value: string };
  calloutBottom: { label: string; value: string };
  specs: string[];
  accent: string;
}

const SLIDES: ShowcaseSlide[] = [
  {
    id: "SZ-580",
    eyebrow: "01 · High-Speed Flow Wrapping",
    title: "Built for relentless throughput.",
    subtitle:
      "Triple-cutter servo precision delivers crisp pillow pouches at up to 500 bags per minute with brushed 304 stainless construction.",
    model: "SZ-580",
    image: "/images/pdf/SZ-580.jpg",
    calloutTop: { label: "Peak Speed", value: "500 bags/min" },
    calloutBottom: { label: "Control", value: "Servo Rotary" },
    specs: ["Double & Triple Cutter", "Stainless Steel Body", "220V / 1Ph / 50Hz"],
    accent: "from-slate-700/20 via-transparent to-blue-900/18"
  },
  {
    id: "GDS210-10",
    eyebrow: "02 · Rotary Premade Pouch",
    title: "Ten stations. Zero guesswork.",
    subtitle:
      "Synchronized pouch picking, coding, opening, filling, and airtight sealing for flat, zipper, stand-up, and doypack formats.",
    model: "GDS210-10",
    image: "/images/pdf/GDS210-10.jpg",
    calloutTop: { label: "Output", value: "100 pouches/min" },
    calloutBottom: { label: "Architecture", value: "10 Working Stations" },
    specs: ["L 120–380 × W 80–210 mm", "8.0 kW General Power", "380V / 3Ph / 50Hz"],
    accent: "from-zinc-700/35 via-transparent to-slate-800/30"
  },
  {
    id: "WP-20",
    eyebrow: "03 · Collaborative Palletizing",
    title: "Robotic power. Human footprint.",
    subtitle:
      "Compact cobot palletizer handles up to 30 kg payloads to 2000 mm stack height — engineered to operate with no protective fencing.",
    model: "WP-20",
    image: "/images/pdf/WP-20.jpg",
    calloutTop: { label: "Max Payload", value: "30 kg Gripper" },
    calloutBottom: { label: "Stack Height", value: "2000 mm" },
    specs: ["Small Footprint", "No Safety Barriers", "3 kW · 380V / 3Ph"],
    accent: "from-neutral-700/35 via-transparent to-blue-900/20"
  }
];

interface AppleShowcaseProps {
  machines: Machine[];
  onSelectModel: (modelId: string) => void;
}

export default function AppleShowcase({ machines, onSelectModel }: AppleShowcaseProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [mobileIdx, setMobileIdx] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  // Merge each showcase chapter with live database records so /admin photo/spec edits reflect immediately
  const slides = useMemo(() => {
    return SLIDES.map((s) => {
      const live =
        machines.find((m) => m.id === s.id) ||
        machines.find((m) => m.model.toLowerCase() === s.model.toLowerCase());
      if (!live) return s;
      return {
        ...s,
        id: live.id,
        model: live.model,
        image: live.image || s.image,
        calloutTop: {
          ...s.calloutTop,
          value: live.speedLabel || s.calloutTop.value
        },
        specs: [
          ...(live.features?.slice(0, 2) || s.specs.slice(0, 2)),
          live.powerSupply || s.specs[2]
        ].filter(Boolean)
      };
    });
  }, [machines]);

  // Desktop-only sticky scroll choreography (zero scroll listeners on mobile -> zero lag!)
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = window.innerWidth >= 768 && !window.matchMedia?.("(pointer: coarse)").matches;
    if (reduced || !isDesktop) return;

    let raf = 0;
    let target = 0;
    let current = 0;

    const measure = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = Math.min(total, Math.max(0, -rect.top));
      target = scrolled / total;
      if (!raf) raf = requestAnimationFrame(step);
    };

    const step = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.0012) {
        current = target;
        setProgress(current);
        raf = 0;
        return;
      }
      current += diff * 0.14;
      setProgress(current);
      raf = requestAnimationFrame(step);
    };

    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const activeIdx = Math.min(slides.length - 1, Math.floor(progress * slides.length));
  const localRaw = progress * slides.length - activeIdx;
  const active = slides[activeIdx];
  const mActive = slides[mobileIdx];

  const jumpToChapter = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const total = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetTop = el.offsetTop + (idx / slides.length) * total + 24;
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  };

  const centerBias = (localRaw - 0.5) * 2;
  const rotY = -centerBias * 11 + pointer.x * 9;
  const rotX = Math.sin(localRaw * Math.PI) * 3 - pointer.y * 7;
  const scale = 0.94 + Math.sin(localRaw * Math.PI) * 0.09;
  const glideX = -centerBias * 26;
  const calloutTopY = -12 + centerBias * -26;
  const calloutBottomY = 12 + centerBias * 24;

  return (
    <>
      {/* ==================== MOBILE SHOWCASE (ZERO SCROLL LAG, CALM TABS) ==================== */}
      <section
        aria-label="Flagship Machine Showcase"
        className="relative z-10 border-b border-white/10 bg-[#070b14]/55 px-4 py-14 text-white md:hidden"
      >
        <div className="mx-auto max-w-xl">
          {/* Chapter Selector Pills */}
          <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setMobileIdx(idx)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold transition ${
                  idx === mobileIdx
                    ? "border-blue-400 bg-blue-600 text-white"
                    : "border-white/15 bg-slate-900/75 text-slate-300"
                }`}
              >
                0{idx + 1} · {s.model}
              </button>
            ))}
          </div>

          <div className="rounded-3xl border border-white/15 bg-slate-900/80 p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-blue-300">
                {mActive.eyebrow}
              </span>
              <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-blue-200">
                {mActive.calloutTop.value}
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl bg-[#f8fafc] p-3">
              <img
                src={resolveImageUrl(mActive.image)}
                alt={mActive.model}
                className="aspect-[16/10] w-full object-contain"
              />
            </div>

            <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight text-white">
              {mActive.title}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{mActive.subtitle}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {mActive.specs.map((sp) => (
                <span
                  key={sp}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200"
                >
                  <ShieldCheck className="h-3 w-3 text-blue-400" />
                  {sp}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onSelectModel(mActive.id)}
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-white text-xs font-bold text-slate-950"
            >
              Inspect {mActive.model} Specs
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ==================== DESKTOP 3D STICKY SCROLL SHOWCASE ==================== */}
      <section
        ref={trackRef}
        aria-label="Flagship 3D Scroll Showcase"
        className="relative z-10 hidden h-[270vh] bg-[#070b14]/35 text-white md:block"
      >
        <div
          className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            setPointer({
              x: (e.clientX / window.innerWidth - 0.5) * 2,
              y: (e.clientY / window.innerHeight - 0.5) * 2
            });
          }}
          onPointerLeave={() => setPointer({ x: 0, y: 0 })}
        >
          <div
            className={`pointer-events-none absolute inset-0 bg-gradient-to-br transition-all duration-700 ${active.accent}`}
          />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.06),transparent_65%)]" />

          <div className="relative mx-auto grid w-full max-w-[1320px] items-center gap-10 px-5 py-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div
              style={{
                transform: `translate3d(0, ${(centerBias * -16).toFixed(1)}px, 0)`,
                transition: "transform 160ms linear"
              }}
            >
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-300 backdrop-blur-md">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
                {active.eyebrow}
              </div>

              <h2
                key={active.id}
                className="apple-text-glide font-display text-5xl font-extrabold leading-[1.06] tracking-tight lg:text-[54px]"
              >
                <span className="bg-gradient-to-r from-white via-slate-100 to-blue-200 bg-clip-text text-transparent">
                  {active.title}
                </span>
              </h2>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300">
                {active.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {active.specs.map((sp) => (
                  <span
                    key={sp}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/50 px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-xl"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
                    {sp}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectModel(active.id)}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-md-dark shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
                >
                  Inspect {active.model} Specs
                  <ArrowRight className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-2">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => jumpToChapter(idx)}
                      aria-label={`Jump to ${s.model}`}
                      className={`h-2.5 rounded-full transition-all duration-300 ${
                        idx === activeIdx ? "w-9 bg-blue-400" : "w-2.5 bg-white/25 hover:bg-white/50"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-center [perspective:1400px]">
              <div
                className="pointer-events-none absolute -top-4 right-2 z-20 rounded-2xl border border-white/20 bg-slate-900/75 px-4 py-3 shadow-2xl backdrop-blur-xl"
                style={{
                  transform: `translate3d(${(pointer.x * 16).toFixed(1)}px, ${calloutTopY.toFixed(1)}px, 60px)`,
                  transition: "transform 160ms linear"
                }}
              >
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-blue-300">
                  <Gauge className="h-3.5 w-3.5" />
                  {active.calloutTop.label}
                </div>
                <div className="mt-0.5 font-display text-lg font-extrabold text-white">
                  {active.calloutTop.value}
                </div>
              </div>

              <div
                className="pointer-events-none absolute -bottom-4 left-2 z-20 rounded-2xl border border-white/20 bg-slate-900/75 px-4 py-3 shadow-2xl backdrop-blur-xl"
                style={{
                  transform: `translate3d(${(pointer.x * -14).toFixed(1)}px, ${calloutBottomY.toFixed(1)}px, 70px)`,
                  transition: "transform 160ms linear"
                }}
              >
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-blue-300">
                  <Layers className="h-3.5 w-3.5" />
                  {active.calloutBottom.label}
                </div>
                <div className="mt-0.5 font-display text-lg font-extrabold text-white">
                  {active.calloutBottom.value}
                </div>
              </div>

              <div
                className="relative w-full overflow-hidden rounded-[28px] border border-white/15 bg-slate-900/55 p-4 shadow-[0_40px_110px_rgba(2,6,23,0.72)] backdrop-blur-2xl"
                style={{
                  transform: `perspective(1400px) translate3d(${glideX.toFixed(1)}px, 0, 20px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                  transformStyle: "preserve-3d",
                  transition: "transform 140ms linear"
                }}
              >
                <div className="mb-2.5 flex items-center justify-between gap-2 px-2 pt-1">
                  <span className="rounded-full border border-blue-400/30 bg-blue-500/20 px-3 py-1 font-mono text-xs font-bold text-blue-200">
                    {active.model}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-300">
                    {active.calloutTop.value} · {Math.round(progress * 100)}%
                  </span>
                </div>
                <div className="overflow-hidden rounded-[20px] bg-[#f8fafc] p-5 ring-1 ring-white/25">
                  <img
                    key={active.image}
                    src={resolveImageUrl(active.image)}
                    alt={active.model}
                    className="apple-img-glide aspect-[16/10] w-full object-contain"
                    style={{ transform: "translateZ(35px)" }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-5 pb-4 text-[11px] font-mono text-slate-400">
            <span>MARK DEVICE PRO SHOWCASE</span>
            <div className="h-1 w-56 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-blue-400 to-slate-200"
                style={{ width: `${Math.min(100, Math.max(4, progress * 100)).toFixed(1)}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
