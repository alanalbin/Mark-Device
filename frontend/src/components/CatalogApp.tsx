"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ChevronRight,
  Cpu,
  Factory,
  Gauge,
  Headphones,
  Layers,
  LayoutGrid,
  List,
  Lock,
  Menu,
  MessageSquare,
  Package,
  Search,
  Settings2,
  ShieldCheck,
  Wheat,
  Wrench,
  X,
  Zap
} from "lucide-react";
import type { CatalogPayload, Machine } from "@/lib/types";
import { fetchClientCatalog, resolveImageUrl } from "@/lib/api";
import Scene3D from "./Scene3D";
import IntroLoader from "./IntroLoader";
import TiltCard from "./TiltCard";
import CompanyIntro from "./CompanyIntro";
import LatestSpotlight from "./LatestSpotlight";
import AppleShowcase from "./AppleShowcase";
import MachineModal from "./MachineModal";
import CompareModal from "./CompareModal";
import SearchModal from "./SearchModal";
import QuoteForm from "./QuoteForm";

interface CatalogAppProps {
  initialData: CatalogPayload;
  dataSource: "api" | "fallback";
}

export default function CatalogApp({ initialData, dataSource }: CatalogAppProps) {
  const [catalogData, setCatalogData] = useState<CatalogPayload>(initialData);
  const [liveSource, setLiveSource] = useState<"api" | "fallback">(dataSource);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [power, setPower] = useState("all");
  const [feature, setFeature] = useState("all");
  const [sort, setSort] = useState("featured");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [activeStep, setActiveStep] = useState(1);
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [quoteMachine, setQuoteMachine] = useState("General Inquiry / Complete Packaging Line");
  const [toast, setToast] = useState<string | null>(null);

  // Global Cmd/Ctrl + K shortcut to open quick search anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Sync live with FastAPI + PostgreSQL on mount so admin edits/hidden/latest changes
  // always reflect immediately on the front page even if SSR fell back during cold start.
  useEffect(() => {
    let active = true;
    fetchClientCatalog()
      .then((res) => {
        if (!active || !res.machines?.length) return;
        setCatalogData({
          catalogRef: res.catalogRef,
          categories: res.categories,
          machines: res.machines,
          workflow: res.workflow,
          solutions: res.solutions,
          optionalConfigs: res.optionalConfigs
        });
        setLiveSource("api");
      })
      .catch(() => {
        // Keep SSR snapshot gracefully if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  // Exclude any machine marked hidden (double-safety on client)
  const visibleMachines = useMemo(
    () => catalogData.machines.filter((m) => !m.isHidden),
    [catalogData.machines]
  );

  // Keep compare list & open modal clean if live refresh hides/deletes a machine
  useEffect(() => {
    setCompareIds((prev) => prev.filter((id) => visibleMachines.some((m) => m.id === id)));
    setSelectedMachine((prev) =>
      prev ? visibleMachines.find((m) => m.id === prev.id) || null : null
    );
  }, [visibleMachines]);

  // Spotlight machine at the very top (admin-selected Latest, falling back to SZ-580 or first featured)
  const latestMachine = useMemo(
    () =>
      visibleMachines.find((m) => m.isLatest) ||
      visibleMachines.find((m) => m.id === "SZ-580") ||
      visibleMachines.find((m) => m.featured) ||
      visibleMachines[0],
    [visibleMachines]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __mdToast?: number }).__mdToast);
    (window as unknown as { __mdToast?: number }).__mdToast = window.setTimeout(() => setToast(null), 2600);
  };

  // Scroll-reveal observer for smooth 3D entry (desktop only for zero mobile lag)
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    if (window.innerWidth <= 768) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view-3d");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.02, rootMargin: "100px 0px 80px 0px" }
    );
    document.querySelectorAll(".reveal-3d").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [catalogData, category, view, search, power, feature]);

  const totalVariants = useMemo(
    () => visibleMachines.reduce((sum, m) => sum + (m.variants || 1), 0),
    [visibleMachines]
  );

  const getCategory = (id: string) => catalogData.categories.find((c) => c.id === id);

  const countInCategory = (id: string) =>
    id === "all"
      ? visibleMachines.length
      : visibleMachines.filter((m) => m.category === id).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = visibleMachines.filter((m) => {
      if (category !== "all" && m.category !== category) return false;
      if (power !== "all" && !m.powerSupply.includes(power)) return false;
      if (feature !== "all") {
        const hay = [m.name, m.summary, m.pouchType, ...m.tags, ...m.features].join(" ").toLowerCase();
        if (feature === "robot") {
          if (!hay.includes("robot") && !hay.includes("cobot") && m.category !== "robotics") return false;
        } else if (!hay.includes(feature.toLowerCase())) return false;
      }
      if (q) {
        const cat = getCategory(m.category);
        const hay = [
          m.model,
          m.name,
          m.summary,
          m.pouchType,
          m.powerSupply,
          cat?.name || "",
          ...m.tags,
          ...m.features,
          ...m.specHeaders,
          ...m.specs.flat()
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "name-asc") list.sort((a, b) => a.model.localeCompare(b.model));
    else if (sort === "speed-desc") list.sort((a, b) => (b.speedNum || 0) - (a.speedNum || 0));
    else if (sort === "power-asc") list.sort((a, b) => (a.powerNum ?? 999) - (b.powerNum ?? 999));
    // Default ("featured") preserves API order: newly added admin machines first -> latest -> featured -> catalog order

    return list;
  }, [visibleMachines, catalogData.categories, category, search, power, feature, sort]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        showToast("Removed from comparison");
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 4) {
        showToast("You can compare up to 4 machines at once");
        return prev;
      }
      showToast("Added to side-by-side comparison");
      return [...prev, id];
    });
  };

  const comparedMachines = useMemo(
    () => compareIds.map((id) => visibleMachines.find((m) => m.id === id)).filter(Boolean) as Machine[],
    [compareIds, visibleMachines]
  );

  const jumpToQuote = (m: Machine) => {
    setQuoteMachine(`${m.model} — ${m.name}`);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const jumpToCategory = (catId: string) => {
    setCategory(catId);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const resetFilters = () => {
    setCategory("all");
    setSearch("");
    setPower("all");
    setFeature("all");
    setSort("featured");
  };

  const activeWorkflow =
    catalogData.workflow.find((w) => w.step === activeStep) || catalogData.workflow[0];
  const isFiltered = category !== "all" || search !== "" || power !== "all" || feature !== "all";

  return (
    <>
      <IntroLoader />
      <Scene3D />

      {/* ============================ HEADER (FLUID SMOKED GLASS) ============================ */}
      <header className="sticky top-0 z-40 h-[68px] border-b border-white/10 bg-[#070b14]/92 backdrop-blur-2xl sm:h-[72px] sm:bg-[#070b14]/65">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-2.5 px-3.5 sm:gap-4 sm:px-5">
          <a href="#top" className="inline-flex shrink-0 items-center transition hover:opacity-90" aria-label="Mark Device Home">
            <img
              src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
              alt="MARK DEVICE Complete Packaging Solution"
              className="h-8 w-auto max-w-[148px] object-contain sm:h-10 sm:max-w-none"
            />
          </a>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {[
              ["Packing Line", "#workflow"],
              ["Categories", "#categories"],
              ["Machines", "#catalog"],
              ["Solutions", "#solutions"],
              ["Contact", "#contact"]
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search machines"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-200 transition hover:border-blue-400/50 hover:bg-white/10 hover:text-white"
            >
              <Search className="h-3.5 w-3.5 text-blue-300" />
              <span className="hidden lg:inline">Search</span>
            </button>
            <button
              type="button"
              onClick={() =>
                compareIds.length > 0 ? setCompareOpen(true) : showToast("Select at least 1 machine to compare")
              }
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-3 text-xs font-semibold backdrop-blur-xl transition sm:px-3.5 ${
                compareIds.length > 0
                  ? "border-blue-400/50 bg-blue-500/20 text-blue-200"
                  : "border-white/15 bg-white/5 text-slate-200 hover:border-white/30 hover:bg-white/10 hover:text-white"
              }`}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Compare</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-600 px-1.5 text-[11px] font-bold text-white">
                {compareIds.length}
              </span>
            </button>
            <a
              href="#contact"
              className="hidden h-9 items-center rounded-full bg-blue-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-blue-500 sm:inline-flex"
            >
              Request Quote
            </a>
            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              aria-label="Toggle Menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="border-b border-white/10 bg-[#0b1020]/95 px-5 pb-5 pt-2 shadow-2xl backdrop-blur-2xl md:hidden">
            <div className="flex flex-col gap-1">
              {[
                ["7-Step Packing Line", "#workflow"],
                ["Categories", "#categories"],
                ["All Machines", "#catalog"],
                ["Solutions", "#solutions"],
                ["About & Contact", "#contact"],
                ["Admin Login", "/admin"]
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMobileMenu(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      <main id="top" className="relative z-10">
        {/* ============================ COMPANY INTRODUCTION ============================ */}
        <CompanyIntro
          totalMachines={visibleMachines.length}
          totalCategories={catalogData.categories.length}
          totalVariants={totalVariants}
          machines={visibleMachines}
          onSelectCategory={jumpToCategory}
          onInspectMachine={setSelectedMachine}
        />

        {/* ============================ 3D CINEMA SHOWFLOOR HERO ============================ */}
        {latestMachine && (
          <LatestSpotlight
            machine={latestMachine}
            machines={visibleMachines}
            totalMachines={visibleMachines.length}
            totalVariants={totalVariants}
            onInspect={setSelectedMachine}
            onQuote={jumpToQuote}
            onJumpCategory={jumpToCategory}
          />
        )}

        {/* ============================ APPLE-STYLE 3D STICKY SHOWCASE ============================ */}
        <AppleShowcase
          machines={visibleMachines}
          onSelectModel={(modelId) => {
            const found =
              visibleMachines.find((m) => m.id === modelId) ||
              visibleMachines.find((m) => m.model.toLowerCase() === modelId.toLowerCase());
            if (found) setSelectedMachine(found);
            else showToast(`${modelId} is currently hidden or unavailable in the catalog`);
          }}
        />

        {/* ============================ 7-STEP WORKFLOW ============================ */}
        <section id="workflow" className="bg-[#070b14]/35 py-12 text-white sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-5">
            <div className="mb-6 flex flex-col items-start justify-between gap-3 md:mb-9 md:flex-row md:items-end md:gap-4">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
                  <span className="h-0.5 w-4 bg-blue-400" /> Turnkey Integration
                </span>
                <h2 className="heading-accent mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  One-Stop 7-Step Automatic Packing Line
                </h2>
              </div>
              <p className="max-w-md text-xs text-slate-300 sm:text-sm">
                Tap or swipe any station below to explore how Mark Device synchronizes primary wrapping, sorting,
                cartoning, case packing, sealing, and palletizing.
              </p>
            </div>

            <div className="no-scrollbar -mx-4 mb-5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 lg:mb-6 lg:grid lg:grid-cols-7 lg:overflow-visible">
              {catalogData.workflow.map((w) => {
                const active = w.step === activeStep;
                return (
                  <button
                    key={w.step}
                    type="button"
                    onClick={() => setActiveStep(w.step)}
                    className={`w-[148px] shrink-0 snap-start rounded-2xl border p-3 text-left transition active:scale-[0.98] sm:w-[164px] lg:w-auto lg:p-3.5 lg:hover:-translate-y-1 ${
                      active
                        ? "border-blue-400/75 bg-gradient-to-b from-blue-600/35 to-slate-900/75 shadow-lg"
                        : "border-white/10 bg-slate-900/55 hover:border-blue-400/45"
                    }`}
                  >
                    <span
                      className={`mb-2 inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                        active ? "bg-blue-500 text-white" : "bg-white/10 text-white"
                      }`}
                    >
                      {w.step}
                    </span>
                    <span className="block font-mono text-[10.5px] text-blue-300">{w.code}</span>
                    <span className="mt-0.5 block text-[11.5px] font-bold leading-snug text-white sm:text-xs">{w.title}</span>
                  </button>
                );
              })}
            </div>

            <div
              key={activeWorkflow.step}
              className="workflow-glide grid items-center gap-8 rounded-3xl border border-white/15 bg-slate-900/55 p-5 backdrop-blur-2xl sm:p-7 lg:grid-cols-[1.1fr_0.9fr]"
            >
              <div className="machine-studio-bg aspect-[16/10] overflow-hidden rounded-2xl p-4">
                <img
                  src={resolveImageUrl(activeWorkflow.image)}
                  alt={activeWorkflow.title}
                  className="machine-studio-img h-full w-full object-contain"
                />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
                  Stage {activeWorkflow.step} of 7 · {activeWorkflow.code}
                </span>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-white">
                  {activeWorkflow.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{activeWorkflow.desc}</p>
                <div className="my-5 flex flex-wrap gap-2">
                  {activeWorkflow.specs.map((sp) => (
                    <span
                      key={sp}
                      className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-slate-100"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => jumpToCategory(activeWorkflow.category)}
                  className="h-9 rounded-md bg-white px-4 text-xs font-bold text-md-dark transition hover:bg-blue-50"
                >
                  Browse Matching Machines
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ============================ CATEGORIES ============================ */}
        <section id="categories" className="bg-[#070b14]/35 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-5">
            <div className="mb-7 flex flex-col items-start justify-between gap-3 md:mb-10 md:flex-row md:items-end md:gap-4">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
                  <span className="h-0.5 w-4 rounded bg-blue-400" /> Product Families
                </span>
                <h2 className="heading-accent mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Browse by Machine Category
                </h2>
              </div>
              <p className="max-w-md text-xs text-slate-300 sm:text-sm">
                Select any category to filter the full technical catalog, compare models side-by-side, or inspect
                multi-variant specifications.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {catalogData.categories.map((cat) => {
                const cnt = countInCategory(cat.id);
                const active = category === cat.id;
                return (
                  <TiltCard
                    key={cat.id}
                    onClick={() => jumpToCategory(cat.id)}
                    className={`reveal-3d group cursor-pointer overflow-hidden rounded-3xl bg-slate-900/60 p-2.5 shadow-card backdrop-blur-xl ${
                      active
                        ? "bg-slate-900/80 ring-2 ring-blue-500/50"
                        : "hover:bg-slate-900/75"
                    }`}
                  >
                    <div className="machine-studio-bg relative aspect-[16/10] overflow-hidden rounded-2xl p-3">
                      <img
                        src={resolveImageUrl(cat.image)}
                        alt={cat.name}
                        loading="lazy"
                        className="machine-studio-img h-full w-full object-contain transition duration-300 group-hover:scale-105"
                      />
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-slate-900/85 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                        {cnt} {cnt === 1 ? "series" : "entries"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-2.5 pb-2 pt-3.5">
                      <div>
                        <h3 className="font-display text-sm font-bold text-white">{cat.shortName}</h3>
                        <p className="text-xs text-slate-400">{cat.tagline}</p>
                      </div>
                      <span
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                          active
                            ? "bg-blue-500 text-white"
                            : "bg-white/10 text-slate-300 group-hover:bg-blue-500 group-hover:text-white"
                        }`}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================ CATALOG ============================ */}
        <section id="catalog" className="border-y border-white/10 bg-[#0b1020]/30 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-5">
            <div className="mb-6 flex flex-col items-start justify-between gap-3 md:mb-8 md:flex-row md:items-end md:gap-4">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
                  <span className="h-0.5 w-4 rounded bg-blue-400" /> Technical Catalog · {catalogData.catalogRef}
                </span>
                <h2 className="heading-accent mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  All Mark Device Machines
                </h2>
              </div>
              <span
                className={`rounded-full border px-3 py-1 font-mono text-[11px] font-semibold backdrop-blur-xl ${
                  liveSource === "api"
                    ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                    : "border-white/15 bg-white/5 text-slate-300"
                }`}
              >
                {liveSource === "api" ? "Live Catalog Connected" : "Catalog Snapshot Mode"}
              </span>
            </div>

            {/* Fluid Glass Filter Toolbar (borderless tonal surface) */}
            <div className="mb-6 rounded-3xl bg-slate-900/60 p-3.5 shadow-card backdrop-blur-2xl sm:p-4">
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <div className="relative col-span-2 sm:min-w-[240px] sm:flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search model (SZ5800, GDS210, liquid...)"
                    className="h-10 w-full rounded-full border border-white/15 bg-slate-950/55 pl-10 pr-9 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-0.5 text-slate-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={power}
                  onChange={(e) => setPower(e.target.value)}
                  className="h-10 w-full rounded-full border border-white/15 bg-slate-950/65 px-3 text-xs font-medium text-slate-200 sm:w-auto sm:px-3.5"
                >
                  <option value="all">Power: All</option>
                  <option value="220V">220V / 1Ph</option>
                  <option value="380V">380V / 3Ph</option>
                </select>

                <select
                  value={feature}
                  onChange={(e) => setFeature(e.target.value)}
                  className="h-10 w-full rounded-full border border-white/15 bg-slate-950/65 px-3 text-xs font-medium text-slate-200 sm:w-auto sm:px-3.5"
                >
                  <option value="all">Feature: All</option>
                  <option value="Stainless steel">Stainless Steel</option>
                  <option value="Box motion">Box Motion</option>
                  <option value="Rotary motion">Rotary Motion</option>
                  <option value="robot">Robotic / Cobot</option>
                  <option value="Carbon steel">Carbon Steel</option>
                </select>

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="h-10 w-full rounded-full border border-white/15 bg-slate-950/65 px-3 text-xs font-medium text-slate-200 sm:w-auto sm:px-3.5"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="name-asc">Sort: Model A–Z</option>
                  <option value="speed-desc">Sort: Speed ↓</option>
                  <option value="power-asc">Sort: Power ↑</option>
                </select>

                <div className="inline-flex h-10 w-fit justify-self-end overflow-hidden rounded-full border border-white/15 bg-slate-950/55">
                  <button
                    type="button"
                    onClick={() => setView("grid")}
                    title="Grid View"
                    className={`inline-flex h-10 w-10 items-center justify-center transition ${
                      view === "grid" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("table")}
                    title="Table View"
                    className={`inline-flex h-10 w-10 items-center justify-center transition ${
                      view === "table" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="no-scrollbar mt-3.5 flex flex-nowrap gap-2 overflow-x-auto border-t border-white/10 pt-3.5 sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => setCategory("all")}
                  className={`h-8 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-xs font-medium transition ${
                    category === "all"
                      ? "border-white bg-white text-slate-950"
                      : "border-white/15 bg-white/5 text-slate-300 hover:border-white/35 hover:text-white"
                  }`}
                >
                  All Machines <span className="opacity-70">{countInCategory("all")}</span>
                </button>
                {catalogData.categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`h-8 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-xs font-medium transition ${
                      category === cat.id
                        ? "border-white bg-white text-slate-950"
                        : "border-white/15 bg-white/5 text-slate-300 hover:border-white/35 hover:text-white"
                    }`}
                  >
                    {cat.shortName} <span className="opacity-70">{countInCategory(cat.id)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4 flex items-center justify-between text-xs text-slate-300">
              <span>
                Showing <strong className="text-white">{filtered.length}</strong> of{" "}
                <strong className="text-white">{visibleMachines.length}</strong> catalog entries
              </span>
              {isFiltered && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-semibold text-blue-400 hover:underline"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {/* Empty State */}
            {filtered.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/20 bg-slate-900/45 py-16 text-center backdrop-blur-xl">
                <h3 className="font-display text-lg font-bold text-white">
                  No machines match your filters
                </h3>
                <p className="mb-5 mt-1 text-sm text-slate-400">
                  Try clearing your search or switching back to all categories.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-9 rounded-full bg-blue-600 px-5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Reset All Filters
                </button>
              </div>
            ) : view === "table" ? (
              <div className="overflow-x-auto rounded-3xl border border-white/10 bg-slate-900/55 shadow-card backdrop-blur-2xl">
                <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 bg-slate-950/60 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      <th className="px-4 py-3.5">Model</th>
                      <th className="px-4 py-3.5">Machine</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Speed</th>
                      <th className="px-4 py-3.5">Power</th>
                      <th className="px-4 py-3.5">Supply</th>
                      <th className="px-4 py-3.5">Weight</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((m) => {
                      const sel = compareIds.includes(m.id);
                      return (
                        <tr key={m.id} className="border-b border-white/[0.06] transition hover:bg-white/[0.04]">
                          <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-blue-300">
                            {m.model}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => setSelectedMachine(m)}
                              className="text-left font-semibold text-white hover:text-blue-300"
                            >
                              {m.name}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-slate-300">{getCategory(m.category)?.shortName}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-200">{m.speedLabel}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-200">{m.powerLabel}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-300">{m.powerSupply}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-300">{m.weightLabel}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => toggleCompare(m.id)}
                              className={`h-8 rounded-full border px-3 text-xs font-semibold transition ${
                                sel
                                  ? "border-blue-400 bg-blue-600 text-white"
                                  : "border-white/15 text-slate-200 hover:border-blue-400"
                              }`}
                            >
                              {sel ? "✓ Added" : "+ Compare"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedMachine(m)}
                              className="ml-2 h-8 rounded-full bg-white px-3.5 text-xs font-bold text-slate-950 hover:bg-blue-50"
                            >
                              Specs
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((m) => {
                  const sel = compareIds.includes(m.id);
                  return (
                    <TiltCard
                      key={m.id}
                      className="reveal-3d flex flex-col overflow-hidden rounded-3xl bg-slate-900/60 p-3 shadow-card backdrop-blur-xl hover:bg-slate-900/75"
                    >
                      <div
                        onClick={() => setSelectedMachine(m)}
                        className="machine-studio-bg relative aspect-[16/10] cursor-pointer overflow-hidden rounded-2xl p-3"
                      >
                        <img
                          src={resolveImageUrl(m.image)}
                          alt={`${m.model} ${m.name}`}
                          loading="lazy"
                          className="machine-studio-img h-full w-full object-contain transition duration-300"
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] font-bold text-white shadow">
                          {m.model}
                        </span>
                        {m.variants ? (
                          <span className="absolute right-3 top-3 rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            {m.variants} Models
                          </span>
                        ) : null}
                        <span className="absolute bottom-2.5 left-3 rounded-full border border-slate-200 bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          {getCategory(m.category)?.shortName}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
                        <h3
                          onClick={() => setSelectedMachine(m)}
                          className="cursor-pointer font-display text-base font-bold leading-snug text-white hover:text-blue-300"
                        >
                          {m.name}
                        </h3>
                        <p className="mb-3.5 mt-1.5 text-xs leading-relaxed text-slate-300">
                          {m.summary}
                        </p>

                        <div className="mb-3.5 grid grid-cols-3 gap-2 rounded-2xl bg-slate-950/50 p-2.5">
                          {[
                            ["Speed", m.speedLabel],
                            ["Power", m.powerLabel],
                            ["Weight", m.weightLabel]
                          ].map(([lbl, val]) => (
                            <div key={lbl} className="min-w-0">
                              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                {lbl}
                              </span>
                              <span className="block truncate font-mono text-[11px] font-semibold text-white" title={val}>
                                {val}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="mb-4 flex flex-wrap gap-1.5">
                          {m.tags.slice(0, 3).map((t, i) => (
                            <span
                              key={t}
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                i === 0 && m.featured
                                  ? "border border-blue-400/25 bg-blue-500/15 text-blue-200"
                                  : "border border-white/10 bg-white/5 text-slate-300"
                              }`}
                            >
                              {t}
                            </span>
                          ))}
                        </div>

                        <div className="mt-auto flex items-center gap-2 border-t border-white/10 pt-3">
                          <button
                            type="button"
                            onClick={() => setSelectedMachine(m)}
                            className="h-9 flex-1 rounded-full bg-white text-xs font-bold text-slate-950 transition hover:bg-blue-50"
                          >
                            View Specifications
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCompare(m.id)}
                            className={`h-9 rounded-full border px-3 text-xs font-semibold transition ${
                              sel
                                ? "border-blue-400 bg-blue-600 text-white"
                                : "border-white/15 bg-white/5 text-slate-200 hover:border-blue-400 hover:text-white"
                            }`}
                          >
                            {sel ? "✓ Added" : "+ Compare"}
                          </button>
                          <button
                            type="button"
                            onClick={() => jumpToQuote(m)}
                            aria-label={`Request quote for ${m.model}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 transition hover:border-blue-400 hover:bg-blue-500/20 hover:text-blue-200"
                          >
                            <MessageSquare className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </TiltCard>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ============================ SOLUTIONS & OPTIONS ============================ */}
        <section id="solutions" className="border-t border-white/10 bg-[#0b1020]/30 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-5">
            <div className="mb-7 sm:mb-9">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
                <span className="h-0.5 w-4 rounded bg-blue-400" /> Engineered Systems
              </span>
              <h2 className="heading-accent mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Automated Industry Solutions
              </h2>
            </div>

            <TiltCard
              maxDeg={3.5}
              className="mb-10 grid items-center gap-8 rounded-3xl bg-slate-900/60 p-5 shadow-card backdrop-blur-2xl sm:p-7 lg:grid-cols-[1.15fr_0.85fr]"
            >
              <div className="machine-studio-bg overflow-hidden rounded-2xl p-3">
                <img
                  src={resolveImageUrl("/images/pdf/solution-bakery-line.jpg")}
                  alt="Automated bakery packaging line"
                  className="machine-studio-img aspect-[16/9] w-full object-contain"
                />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
                  Hot Sale Solutions
                </span>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-white">
                  Automated Packaging Lines for Bakery &amp; Confectionery
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  High-efficiency multi-lane feeding, automatic deoxidizer insertion, tray loading, and
                  synchronized horizontal flow wrapping engineered for continuous high-output plants.
                </p>
                <div className="my-5 flex flex-wrap gap-2">
                  {[
                    "Cakes with Deoxidizer",
                    "Cakes with/without Tray",
                    "Swiss Rolls",
                    "Wafers",
                    "Sandwich Biscuits",
                    "Rice Rollers"
                  ].map((chip, i) => (
                    <span
                      key={chip}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        i < 2
                          ? "border border-blue-400/30 bg-blue-500/15 text-blue-200"
                          : "border border-white/10 bg-white/5 text-slate-200"
                      }`}
                    >
                      {chip}
                    </span>
                  ))}
                </div>
                <a
                  href="#contact"
                  className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-bold text-slate-950 transition hover:bg-blue-50"
                >
                  Discuss a Custom Line
                </a>
              </div>
            </TiltCard>

            <div className="mb-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {catalogData.solutions.map((sol) => (
                <TiltCard
                  key={sol.title}
                  className="reveal-3d overflow-hidden rounded-3xl bg-slate-900/60 p-2.5 shadow-card backdrop-blur-xl hover:bg-slate-900/75"
                >
                  <div className="machine-studio-bg aspect-[16/10] overflow-hidden rounded-2xl p-3">
                    <img
                      src={resolveImageUrl(sol.image)}
                      alt={sol.title}
                      loading="lazy"
                      className="machine-studio-img h-full w-full object-contain"
                    />
                  </div>
                  <div className="p-3.5">
                    <h4 className="font-display text-base font-bold text-white">{sol.title}</h4>
                    <p className="mt-1.5 text-sm text-slate-300">{sol.desc}</p>
                    <span className="mt-3 inline-block text-[11px] font-bold uppercase tracking-wider text-blue-400">
                      {sol.tag}
                    </span>
                  </div>
                </TiltCard>
              ))}
            </div>

            <h3 className="mb-4 flex items-center gap-2.5 font-display text-xl font-extrabold text-white">
              <span className="h-5 w-1 rounded bg-blue-400" />
              Optional Configurations &amp; Auxiliary Equipment
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {catalogData.optionalConfigs.map((opt) => (
                <TiltCard
                  key={opt.name}
                  maxDeg={7}
                  className="flex flex-col items-center gap-2.5 rounded-2xl border border-white/10 bg-slate-900/50 p-2.5 text-center backdrop-blur-xl hover:border-blue-400/40"
                >
                  <div className="machine-studio-bg aspect-[4/3] w-full overflow-hidden rounded-xl p-2">
                    <img
                      src={resolveImageUrl(opt.image)}
                      alt={opt.name}
                      loading="lazy"
                      className="machine-studio-img h-full w-full object-contain"
                    />
                  </div>
                  <span className="pb-1 text-xs font-semibold text-slate-200">{opt.name}</span>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* ============================ ABOUT & CONTACT ============================ */}
        <section id="industries" className="border-t border-white/10 bg-[#070b14]/35 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-5">
            <div className="mb-7 flex flex-col items-start justify-between gap-3 md:mb-10 md:flex-row md:items-end md:gap-4">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
                  <span className="h-0.5 w-4 rounded bg-blue-400" /> Industries We Serve
                </span>
                <h2 className="heading-accent mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  Packaging Solutions Across Every Sector
                </h2>
              </div>
              <p className="max-w-md text-sm text-slate-300">
                Click any industry below to filter matching Mark Device machines directly inside the catalog.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "Bakery & Confectionery",
                  items: "Cakes, Swiss rolls, wafers, biscuits, sliced toast",
                  icon: Wheat,
                  cat: "horizontal",
                  q: ""
                },
                {
                  title: "Snacks, Nuts & Grains",
                  items: "Chips, mixed nuts, pulses, spices, tea, dry foods",
                  icon: Package,
                  cat: "premade",
                  q: ""
                },
                {
                  title: "Liquids, Sauces & Pastes",
                  items: "Oils, condiments, high-viscosity fluids (1 ml – 5 kg)",
                  icon: Gauge,
                  cat: "vertical",
                  q: "liquid"
                },
                {
                  title: "Frozen Food & Seafood",
                  items: "Dumplings, siumai, wontons, shrimp peeling lines",
                  icon: Layers,
                  cat: "food",
                  q: ""
                },
                {
                  title: "Vacuum & Extended Shelf-Life",
                  items: "Nylon, foil, deoxidizer & desiccant sachet packing",
                  icon: ShieldCheck,
                  cat: "vacuum",
                  q: ""
                },
                {
                  title: "Cartoning & End-of-Line Logistics",
                  items: "Folding cartons, case erecting, robotic sorting & palletizing",
                  icon: Factory,
                  cat: "robotics",
                  q: ""
                }
              ].map((ind) => {
                const Icon = ind.icon;
                return (
                  <TiltCard
                    key={ind.title}
                    onClick={() => {
                      setCategory(ind.cat);
                      setSearch(ind.q);
                      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="reveal-3d group cursor-pointer rounded-3xl bg-slate-900/60 p-6 shadow-card backdrop-blur-xl transition hover:bg-slate-900/80"
                  >
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300 transition group-hover:bg-blue-600 group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-base font-bold text-white">{ind.title}</h3>
                    <p className="mt-1.5 text-sm text-slate-300">{ind.items}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-400 group-hover:text-white">
                      View Machines <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </TiltCard>
                );
              })}
            </div>

            {/* Why Choose Mark Device */}
            <div className="mt-16 rounded-3xl bg-slate-900/65 p-8 text-white shadow-2xl backdrop-blur-2xl sm:p-10">
              <div className="mb-8 max-w-2xl">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
                  <span className="h-0.5 w-4 rounded bg-blue-400" /> Why Choose Mark Device
                </span>
                <h3 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
                  Engineered for Reliability, Hygiene &amp; Output
                </h3>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    icon: Cpu,
                    title: "Servo & PLC Automation",
                    desc: "Digital control over sealing temperature, pouch length, print registration, and line speed."
                  },
                  {
                    icon: ShieldCheck,
                    title: "304 Stainless Build",
                    desc: "Corrosion-resistant, food-grade construction engineered for easy sanitation and durability."
                  },
                  {
                    icon: Wrench,
                    title: "Custom Line Integration",
                    desc: "Configured around your bag sizes, multi-head weighers, fillers, and factory footprint."
                  },
                  {
                    icon: Headphones,
                    title: "Dedicated India Support",
                    desc: "Direct consultation and technical assistance from Kannur (HO) and Mangalore (Br.)."
                  }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="rounded-2xl bg-slate-950/50 p-5">
                      <Icon className="mb-3 h-5 w-5 text-blue-400" />
                      <h4 className="font-display text-sm font-bold text-white">{item.title}</h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* 5-Stage Core Machine Architecture */}
              <div className="mt-10 border-t border-white/10 pt-8">
                <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-300">
                  <Settings2 className="h-4 w-4 text-blue-400" />
                  Core Machine Architecture
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    ["01", "Feeding System", "Powders, granules, liquids, biscuits, or trayed items via weigher or conveyor."],
                    ["02", "Forming & Filling", "Automatic pouch forming/opening with accurate dosing and minimal waste."],
                    ["03", "PLC Control Panel", "Touchscreen HMI managing recipes, speeds, alarms, and heat zones."],
                    ["04", "Sealing Mechanism", "Rotary, box-motion, or vacuum sealing for airtight, leak-proof packs."],
                    ["05", "Drive & Electrical", "Energy-efficient servo drives on 220V 1Ph or 380V 3Ph supplies."]
                  ].map(([num, title, desc]) => (
                    <div key={num} className="rounded-2xl bg-white/[0.04] p-4">
                      <span className="font-mono text-xs font-bold text-blue-400">{num}</span>
                      <h5 className="mt-1 text-sm font-bold text-white">{title}</h5>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="border-t border-white/10 bg-[#0b1020]/35 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto grid max-w-[1320px] items-start gap-8 px-4 sm:px-5 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-400">
                <span className="h-0.5 w-4 rounded bg-blue-400" /> Mark Device · www.markdevice.com
              </span>
              <h2 className="heading-accent mt-2 font-display text-3xl font-bold tracking-tight">
                Import &amp; Export Packaging &amp; Food Processing Machinery
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Mark Device is your one-stop packaging machinery importer delivering complete automatic packing
                systems — from standalone servo wrappers and VFFS units to full robotic end-of-line automation.
              </p>

              <div className="mt-7 space-y-3.5">
                <div className="rounded-3xl bg-slate-900/60 p-5 shadow-card backdrop-blur-xl">
                  <span className="mb-2 inline-block font-mono text-[11px] font-bold uppercase tracking-wider text-blue-300">
                    Head Office (HO)
                  </span>
                  <h4 className="font-display text-base font-bold text-white">Mark Device — Kannur</h4>
                  <p className="text-sm text-slate-300">
                    CW 35-3960, Al-Noor Plaza, Bellard Road, Kannur, Kerala, India, Pin - 670 001
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs font-semibold text-blue-300">
                    <a href="tel:+919447690983" className="hover:text-white">+91 94476 90983</a>
                    <a href="tel:+917907527226" className="hover:text-white">+91 79075 27226</a>
                    <a href="tel:+914972704245" className="hover:text-white">+91 49727 04245</a>
                    <a href="mailto:markknr@gmail.com" className="hover:text-white">markknr@gmail.com</a>
                  </div>
                </div>
                <div className="rounded-3xl bg-slate-900/60 p-5 shadow-card backdrop-blur-xl">
                  <span className="mb-2 inline-block font-mono text-[11px] font-bold uppercase tracking-wider text-blue-300">
                    Branch Office (Br.)
                  </span>
                  <h4 className="font-display text-base font-bold text-white">Mark Device — Mangalore</h4>
                  <p className="text-sm text-slate-300">
                    Room No. 202, Arfa Mirage Towers, Morgans Gate, Jeepu, Mangalore, Pin - 575 002
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs font-semibold text-blue-300">
                    <a href="tel:+918606409992" className="hover:text-white">+91 86064 09992</a>
                    <a href="mailto:markmnglr@gmail.com" className="hover:text-white">markmnglr@gmail.com</a>
                  </div>
                </div>
              </div>
            </div>

            <QuoteForm
              machines={visibleMachines}
              selectedMachine={quoteMachine}
              onChangeMachine={setQuoteMachine}
              onToast={showToast}
            />
          </div>
        </section>
      </main>

      {/* ============================ FOOTER ============================ */}
      <footer className="relative z-10 border-t border-white/10 bg-[#070b14]/75 pb-7 pt-14 text-slate-300 backdrop-blur-2xl">
        <div className="mx-auto grid max-w-[1320px] gap-10 border-b border-white/10 px-5 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="inline-flex">
              <img
                src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
                alt="MARK DEVICE"
                className="h-10 w-auto object-contain"
              />
            </div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-slate-400">
              One-stop packaging machinery importer supplying horizontal, vertical, premade pouch, vacuum,
              cartoning, robotic, and food processing systems.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-white">Categories</h4>
            <ul className="space-y-2 text-xs">
              {catalogData.categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => jumpToCategory(cat.id)}
                    className="hover:text-blue-300"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-white">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#top" className="hover:text-blue-300">Home</a></li>
              <li><a href="#catalog" className="hover:text-blue-300">Full Catalog</a></li>
              <li><a href="#workflow" className="hover:text-blue-300">7-Step Packing Line</a></li>
              <li><a href="#solutions" className="hover:text-blue-300">Automated Solutions</a></li>
              <li><a href="#contact" className="hover:text-blue-300">Request a Quote</a></li>
            </ul>
          </div>
          <div className="text-xs leading-relaxed">
            <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-white">Offices</h4>
            <p>
              <strong className="text-white">HO:</strong> CW 35-3960, Al-Noor Plaza, Bellard Road, Kannur - 670 001, Kerala
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-400">+91 94476 90983 · markknr@gmail.com</p>
            <p className="mt-2.5">
              <strong className="text-white">Br:</strong> Room No. 202, Arfa Mirage Towers, Morgans Gate, Jeepu, Mangalore - 575 002
            </p>
            <p className="mt-1 font-mono text-[11px] text-slate-400">+91 86064 09992 · markmnglr@gmail.com</p>
            <p className="mt-3 font-mono text-blue-300">www.markdevice.com</p>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 pt-6 text-xs text-slate-400">
          <span>&copy; {new Date().getFullYear()} MARK DEVICE. Complete Packaging Solution.</span>
          <div className="flex flex-wrap items-center gap-4">
            <span>
              Catalog Ref: <strong className="font-mono text-white">{catalogData.catalogRef}</strong>
            </span>
            <a
              href="/admin"
              className="admin-footer-btn inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:border-md-blue hover:bg-md-blue"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin Login
            </a>
          </div>
        </div>
      </footer>

      {/* Floating Compare Bar */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-3 left-1/2 z-40 flex w-[calc(100%-24px)] max-w-[860px] -translate-x-1/2 flex-col items-stretch gap-2.5 rounded-xl border border-white/15 bg-md-dark px-4 py-3 text-white shadow-2xl sm:bottom-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-5">
          <div>
            <div className="mb-1 text-[10px] font-bold uppercase tracking-widest text-blue-300">
              Comparison ({compareIds.length}/4)
            </div>
            <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto sm:flex-wrap sm:gap-2">
              {comparedMachines.map((m) => (
                <span
                  key={m.id}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded bg-white/10 px-2.5 py-1 font-mono text-[11px] sm:text-xs"
                >
                  {m.model}
                  <button
                    type="button"
                    onClick={() => toggleCompare(m.id)}
                    className="text-white/70 hover:text-white"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="h-9 rounded-md border border-white/25 px-3 text-xs font-semibold hover:bg-white/10 sm:h-8"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="h-9 rounded-md bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500 sm:h-8"
            >
              Compare Now
            </button>
          </div>
        </div>
      )}

      {/* 3D Modals */}
      <MachineModal
        machine={selectedMachine}
        category={selectedMachine ? getCategory(selectedMachine.category) : undefined}
        isCompared={selectedMachine ? compareIds.includes(selectedMachine.id) : false}
        onClose={() => setSelectedMachine(null)}
        onToggleCompare={toggleCompare}
        onRequestQuote={jumpToQuote}
      />

      <CompareModal
        open={compareOpen}
        machines={comparedMachines}
        categories={catalogData.categories}
        onClose={() => setCompareOpen(false)}
        onRequestQuote={jumpToQuote}
      />

      <SearchModal
        open={searchOpen}
        machines={visibleMachines}
        categories={catalogData.categories}
        onClose={() => setSearchOpen(false)}
        onSelectMachine={setSelectedMachine}
        onFilterCatalog={(q) => {
          setCategory("all");
          setSearch(q);
          document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* Toast */}
      {toast && (
        <div className="fixed right-5 top-20 z-[60] max-w-sm rounded-xl border border-white/15 bg-slate-900/95 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl backdrop-blur-xl">
          {toast}
        </div>
      )}

      {/* Floating Quick-Quote Action Button (bottom-right, no watermark collision!) */}
      {compareIds.length === 0 && (
        <a
          href="#contact"
          aria-label="Quick Quote Inquiry"
          className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/75 px-4 py-2 text-[11px] font-bold text-white shadow-2xl backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-blue-400/50 hover:bg-blue-600 sm:bottom-5 sm:right-5 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
        >
          <Zap className="h-3.5 w-3.5 text-blue-400" />
          Quick Quote
        </a>
      )}
    </>
  );
}
