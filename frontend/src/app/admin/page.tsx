"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, LogOut, Pencil, Plus, RefreshCw, Search, Sparkles, Trash2, Upload, X } from "lucide-react";
import type { Category, Machine, QuoteResponse } from "@/lib/types";
import Scene3D from "@/components/Scene3D";
import TiltCard from "@/components/TiltCard";
import {
  ApiError,
  adminLogin,
  createAdminMachine,
  deleteAdminMachine,
  fetchAdminMe,
  fetchAdminQuotes,
  fetchClientCatalog,
  resolveImageUrl,
  setAdminMachineLatest,
  setAdminMachineVisibility,
  updateAdminMachine,
  updateAdminQuoteStatus,
  uploadAdminImage
} from "@/lib/api";

const TOKEN_KEY = "md_admin_token";

const EMPTY_MACHINE: Machine = {
  id: "",
  model: "",
  name: "",
  category: "horizontal",
  image: "/images/pdf/SI-150.jpg",
  featured: false,
  isHidden: false,
  isLatest: false,
  variants: null,
  speedNum: null,
  speedLabel: "",
  powerNum: null,
  powerLabel: "",
  weightLabel: "",
  powerSupply: "220V / 1Ph / 50Hz",
  pouchType: "",
  summary: "",
  features: ["Servo control", "Stainless steel machine body", "External compressed air required"],
  tags: [],
  specHeaders: [""],
  specs: []
};

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login form (ONLY email + password — no other login options)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [tab, setTab] = useState<"quotes" | "machines">("quotes");
  const [quotes, setQuotes] = useState<QuoteResponse[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [backendOutdated, setBackendOutdated] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Manage Machines search, filter & hover preview
  const [machineQuery, setMachineQuery] = useState("");
  const [machineCategory, setMachineCategory] = useState("all");
  const [machineStatus, setMachineStatus] = useState<"all" | "visible" | "hidden" | "latest">("all");
  const [hoverPreview, setHoverPreview] = useState<{
    machine: Machine;
    x: number;
    y: number;
  } | null>(null);

  // Machine editor modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingIsNew, setEditingIsNew] = useState(true);
  const [draft, setDraft] = useState<Machine>(EMPTY_MACHINE);
  const [tagsText, setTagsText] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [savingMachine, setSavingMachine] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const filteredMachines = useMemo(() => {
    const needle = machineQuery.trim().toLowerCase();
    return machines.filter((m) => {
      if (machineCategory !== "all" && m.category !== machineCategory) return false;
      if (machineStatus === "visible" && m.isHidden) return false;
      if (machineStatus === "hidden" && !m.isHidden) return false;
      if (machineStatus === "latest" && !m.isLatest && !m.featured) return false;
      if (!needle) return true;
      const cat = categories.find((c) => c.id === m.category);
      const hay = [
        m.id,
        m.model,
        m.name,
        cat?.name || "",
        cat?.shortName || "",
        m.speedLabel,
        m.powerLabel,
        m.pouchType,
        m.summary,
        ...(m.tags || []),
        ...(m.features || [])
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(needle);
    });
  }, [machines, categories, machineQuery, machineCategory, machineStatus]);

  const handleRowHover = (e: React.MouseEvent<HTMLElement>, m: Machine) => {
    if (typeof window === "undefined" || window.innerWidth < 1024) return;
    const cardW = 320;
    const cardH = 300;
    const gap = 20;
    let x = e.clientX + gap;
    if (x + cardW > window.innerWidth - 16) {
      x = Math.max(16, e.clientX - cardW - gap);
    }
    let y = e.clientY - cardH / 2;
    if (y < 16) y = 16;
    if (y + cardH > window.innerHeight - 16) y = Math.max(16, window.innerHeight - cardH - 16);
    setHoverPreview({ machine: m, x, y });
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout((window as unknown as { __mdAdminToast?: number }).__mdAdminToast);
    (window as unknown as { __mdAdminToast?: number }).__mdAdminToast = window.setTimeout(() => setToast(null), 4200);
  };

  const handleActionError = (err: unknown, fallback: string) => {
    if (err instanceof ApiError && err.status === 401) {
      window.sessionStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setAdminEmail("");
      setLoginError("Your admin session expired. Please sign in again.");
      return;
    }
    showToast(err instanceof Error ? err.message : fallback);
  };

  // Restore session on mount
  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.sessionStorage.getItem(TOKEN_KEY) : null;
    if (!saved) {
      setCheckingAuth(false);
      return;
    }
    fetchAdminMe(saved)
      .then((me) => {
        setToken(saved);
        setAdminEmail(me.email);
      })
      .catch(() => {
        window.sessionStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const loadDashboard = async (activeToken: string) => {
    setLoadingData(true);
    try {
      const [q, cat] = await Promise.all([
        fetchAdminQuotes(activeToken),
        fetchClientCatalog(activeToken)
      ]);
      setQuotes(q);
      setMachines(cat.machines);
      setCategories(cat.categories);
      setBackendOutdated(!cat.supportsVisibilityAndLatest);
    } catch (err) {
      handleActionError(err, "Failed to load data");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (token) loadDashboard(token);
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!email.trim() || !password) {
      setLoginError("Please enter both email and password.");
      return;
    }
    setLoggingIn(true);
    try {
      const res = await adminLogin(email.trim(), password);
      window.sessionStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
      setAdminEmail(res.email);
      setPassword("");
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Invalid email or password.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setAdminEmail("");
    setQuotes([]);
    setEmail("");
    setPassword("");
  };

  const handleQuoteStatus = async (id: number, status: "new" | "contacted" | "quoted" | "closed") => {
    if (!token) return;
    try {
      const updated = await updateAdminQuoteStatus(token, id, status);
      setQuotes((prev) => prev.map((q) => (q.id === id ? updated : q)));
      showToast(`Quote #${id} marked as ${status}`);
    } catch (err) {
      handleActionError(err, "Failed to update quote status");
    }
  };

  const openNewMachine = () => {
    setEditingIsNew(true);
    setDraft({
      ...EMPTY_MACHINE,
      category: categories[0]?.id || "horizontal"
    });
    setTagsText("");
    setFeaturesText(EMPTY_MACHINE.features.join("\n"));
    setEditorOpen(true);
  };

  const openEditMachine = (m: Machine) => {
    setEditingIsNew(false);
    setDraft({ ...m });
    setTagsText((m.tags || []).join(", "));
    setFeaturesText((m.features || []).join("\n"));
    setEditorOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !token) return;
    setUploadingImg(true);
    try {
      const res = await uploadAdminImage(token, file);
      setDraft((d) => ({ ...d, image: res.url }));
      showToast("Image uploaded successfully!");
    } catch (err) {
      handleActionError(err, "Image upload failed");
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const normalizedId = editingIsNew
      ? draft.id.trim().replace(/\s+/g, "-")
      : draft.id.trim();
    if (!normalizedId || !draft.model.trim() || !draft.name.trim()) {
      showToast("ID, Model, and Name are required");
      return;
    }
    const payload: Machine = {
      ...draft,
      id: normalizedId,
      model: draft.model.trim(),
      name: draft.name.trim(),
      tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      features: featuresText.split("\n").map((f) => f.trim()).filter(Boolean),
      specHeaders: draft.specHeaders.length && draft.specHeaders[0] ? draft.specHeaders : [draft.model.trim()]
    };

    setSavingMachine(true);
    try {
      if (editingIsNew) {
        const created = await createAdminMachine(token, payload);
        setMachines((prev) => [
          created,
          ...(created.isLatest ? prev.map((x) => ({ ...x, isLatest: false })) : prev)
        ]);
        showToast(`Created ${created.model}`);
      } else {
        const updated = await updateAdminMachine(token, payload);
        setMachines((prev) =>
          prev.map((m) =>
            m.id === updated.id
              ? updated
              : updated.isLatest
                ? { ...m, isLatest: false }
                : m
          )
        );
        showToast(`Updated ${updated.model}`);
      }
      setEditorOpen(false);
    } catch (err) {
      handleActionError(err, "Save failed");
    } finally {
      setSavingMachine(false);
    }
  };

  const handleDeleteMachine = async (m: Machine) => {
    if (!token || busyId) return;
    if (!window.confirm(`Delete "${m.model} — ${m.name}" from the catalog?`)) return;
    setBusyId(m.id);
    try {
      await deleteAdminMachine(token, m.id);
      setMachines((prev) => prev.filter((x) => x.id !== m.id));
      showToast(`Deleted ${m.model}`);
    } catch (err) {
      handleActionError(err, "Failed to delete machine");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleHidden = async (m: Machine) => {
    if (!token || busyId) return;
    const nextHidden = !m.isHidden;
    setBusyId(m.id);
    try {
      const updated = await setAdminMachineVisibility(token, m.id, nextHidden);
      setMachines((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      showToast(nextHidden ? `${m.model} hidden from website` : `${m.model} is now visible on website`);
    } catch (err) {
      handleActionError(err, "Failed to update visibility");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleLatest = async (m: Machine) => {
    if (!token || busyId) return;
    const nextLatest = !m.isLatest;
    setBusyId(m.id);
    try {
      const updated = await setAdminMachineLatest(token, m.id, nextLatest);
      setMachines((prev) =>
        prev.map((x) =>
          x.id === updated.id ? updated : nextLatest ? { ...x, isLatest: false } : x
        )
      );
      showToast(nextLatest ? `${m.model} set as Latest Hero Showcase!` : `Removed Latest tag from ${m.model}`);
    } catch (err) {
      handleActionError(err, "Failed to update latest spotlight");
    } finally {
      setBusyId(null);
    }
  };

  // Loading check
  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070b14] text-sm text-slate-300">
        Checking admin session...
      </div>
    );
  }

  // ============================== LOGIN SCREEN (ONLY Email + Password) ==============================
  if (!token) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-transparent px-4 py-12">
        <Scene3D />
        <TiltCard maxDeg={5} className="modal-dialog-3d relative z-10 w-full max-w-md rounded-3xl border border-white/15 bg-slate-900/55 p-8 shadow-2xl backdrop-blur-2xl">
          <div className="mb-6 flex flex-col items-center text-center">
            <img
              src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
              alt="MARK DEVICE"
              className="mb-4 h-12 w-auto max-w-[230px] object-contain"
            />
            <h1 className="font-display text-2xl font-extrabold text-white">Admin Login</h1>
            <p className="mt-1 text-xs text-slate-300">Sign in with your Mark Device administrator credentials.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            <div>
              <label htmlFor="adminEmail" className="mb-1.5 block text-xs font-semibold text-slate-300">
                Email Address
              </label>
              <input
                id="adminEmail"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="h-11 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                required
              />
            </div>

            <div>
              <label htmlFor="adminPassword" className="mb-1.5 block text-xs font-semibold text-slate-300">
                Password
              </label>
              <input
                id="adminPassword"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="h-11 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                required
              />
            </div>

            {loginError && (
              <div className="rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-xs font-medium text-red-200">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="h-11 w-full rounded-full bg-blue-600 text-sm font-bold text-white shadow-[0_6px_22px_rgba(37,99,235,0.4)] transition hover:bg-blue-500 disabled:opacity-60"
            >
              {loggingIn ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Mark Device Catalog
            </Link>
          </div>
        </TiltCard>
      </div>
    );
  }

  // ============================== ADMIN DASHBOARD ==============================
  const newQuotesCount = quotes.filter((q) => q.status === "new").length;
  const hiddenCount = machines.filter((m) => m.isHidden).length;

  return (
    <div className="relative min-h-screen bg-[#070b14] text-slate-100">
      <Scene3D />
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/70 text-white backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-3">
            <Link href="/" className="shrink-0">
              <img
                src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
                alt="MARK DEVICE"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <span className="rounded-full border border-blue-400/30 bg-blue-500/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-blue-200">
              ADMIN
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium text-slate-300 sm:inline">{adminEmail}</span>
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white hover:bg-white/15 sm:gap-1.5 sm:px-3.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1 rounded-full bg-white/10 px-3 text-xs font-semibold text-white hover:bg-red-600 sm:gap-1.5 sm:px-3.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-5 py-8">
        {/* KPI Cards */}
        <div className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[
            ["Total Quotes", quotes.length, "text-blue-300"],
            ["New Quote Leads", newQuotesCount, "text-white"],
            ["Catalog Machines", machines.length, "text-slate-100"],
            ["Hidden Machines", hiddenCount, "text-amber-300"]
          ].map(([label, val, color]) => (
            <div key={String(label)} className="rounded-3xl border border-white/10 bg-slate-900/55 p-5 shadow-card backdrop-blur-xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>
              <strong className={`mt-1 block font-display text-3xl font-extrabold ${color}`}>{val}</strong>
            </div>
          ))}
        </div>

        {/* Tabs & Actions */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-white/15 bg-slate-900/60 p-1 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => {
                setHoverPreview(null);
                setTab("quotes");
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === "quotes" ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              Quote Requests ({quotes.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("machines")}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === "machines" ? "bg-blue-600 text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              Manage Machines ({machines.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => token && loadDashboard(token)}
              disabled={loadingData}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/55 px-3.5 text-xs font-semibold text-slate-200 backdrop-blur-xl hover:bg-white/10"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
              Refresh
            </button>
            {tab === "machines" && (
              <button
                type="button"
                onClick={openNewMachine}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Machine
              </button>
            )}
          </div>
        </div>

        {backendOutdated && tab === "machines" && (
          <div className="mb-4 rounded-2xl border border-amber-400/35 bg-amber-500/15 px-4 py-3 text-xs leading-relaxed text-amber-100 backdrop-blur-xl">
            <strong className="font-bold text-amber-200">Backend Update Needed:</strong>{" "}
            Your live Render backend (<code>markdevice-api</code>) is still running an older build that does not have{" "}
            <strong>Hide/Show</strong>, <strong>Latest Hero</strong>, or the 28 new 2026 machines yet. Open Render &rarr;{" "}
            <strong>markdevice-api</strong> &rarr; <strong>Manual Deploy &rarr; Deploy latest commit</strong> to enable all actions.
          </div>
        )}

        {/* Tab Content: Quotes */}
        {tab === "quotes" ? (
          <div className="overflow-x-auto rounded-3xl border border-white/10 bg-slate-900/55 shadow-card backdrop-blur-2xl">
            {quotes.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-300">
                No quote requests yet. Inquiries submitted from the website will appear here automatically.
              </div>
            ) : (
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-950/65 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    <th className="px-4 py-3.5">#</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Contact</th>
                    <th className="px-4 py-3.5">Machine</th>
                    <th className="px-4 py-3.5">Notes</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {quotes.map((q) => (
                    <tr key={q.id} className="border-b border-white/[0.06] hover:bg-white/[0.04]">
                      <td className="px-4 py-3 font-mono text-xs text-slate-400">#{q.id}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">{q.name}</div>
                        <div className="text-xs text-slate-400">{q.company || "—"}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="font-mono font-semibold text-blue-300">{q.phone}</div>
                        <div className="text-slate-400">{q.email || "—"}</div>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-200">{q.machine_interest}</td>
                      <td className="max-w-xs px-4 py-3 text-xs text-slate-300">{q.notes || "—"}</td>
                      <td className="px-4 py-3">
                        <select
                          value={q.status}
                          onChange={(e) =>
                            handleQuoteStatus(q.id, e.target.value as "new" | "contacted" | "quoted" | "closed")
                          }
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                            q.status === "new"
                              ? "border-amber-400/40 bg-amber-500/20 text-amber-200"
                              : q.status === "quoted"
                                ? "border-blue-400/40 bg-blue-500/20 text-blue-200"
                                : q.status === "closed"
                                  ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-200"
                                  : "border-white/15 bg-slate-900 text-slate-200"
                          }`}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="quoted">Quoted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-400">
                        {new Date(q.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          /* Tab Content: Machines */
          <div className="space-y-4">
            {/* Search & Filter Toolbar */}
            <div className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-slate-900/55 p-4 backdrop-blur-2xl md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={machineQuery}
                  onChange={(e) => setMachineQuery(e.target.value)}
                  placeholder="Search by model, name, ID, category, or tags..."
                  className="h-10 w-full rounded-full border border-white/15 bg-slate-950/60 pl-10 pr-9 text-sm text-white placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
                />
                {machineQuery && (
                  <button
                    type="button"
                    onClick={() => setMachineQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={machineCategory}
                  onChange={(e) => setMachineCategory(e.target.value)}
                  className="h-10 rounded-full border border-white/15 bg-slate-950/60 px-3.5 text-xs font-medium text-slate-200 focus:border-blue-400 focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shortName}
                    </option>
                  ))}
                </select>

                <select
                  value={machineStatus}
                  onChange={(e) =>
                    setMachineStatus(e.target.value as "all" | "visible" | "hidden" | "latest")
                  }
                  className="h-10 rounded-full border border-white/15 bg-slate-950/60 px-3.5 text-xs font-medium text-slate-200 focus:border-blue-400 focus:outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="visible">Visible</option>
                  <option value="hidden">Hidden</option>
                  <option value="latest">Latest / Featured</option>
                </select>

                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-slate-300">
                  {filteredMachines.length} / {machines.length}
                </span>

                {(machineQuery || machineCategory !== "all" || machineStatus !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setMachineQuery("");
                      setMachineCategory("all");
                      setMachineStatus("all");
                    }}
                    className="h-9 rounded-full border border-blue-400/35 bg-blue-500/15 px-3 text-xs font-semibold text-blue-200 hover:bg-blue-500/25"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div
              className="overflow-x-auto rounded-3xl border border-white/10 bg-slate-900/55 shadow-card backdrop-blur-2xl"
              onMouseLeave={() => setHoverPreview(null)}
            >
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-950/65 text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    <th className="px-4 py-3.5">Photo</th>
                    <th className="px-4 py-3.5">Model</th>
                    <th className="px-4 py-3.5">Name</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Speed</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMachines.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-300">
                        No machines match your search. Try another model number or clear the filters.
                      </td>
                    </tr>
                  ) : (
                    filteredMachines.map((m) => (
                      <tr
                        key={m.id}
                        onMouseEnter={(e) => handleRowHover(e, m)}
                        onMouseMove={(e) => handleRowHover(e, m)}
                        onMouseLeave={() => setHoverPreview(null)}
                        className={`border-b border-white/[0.06] transition hover:bg-white/[0.05] ${m.isHidden ? "bg-amber-500/5 opacity-80" : ""}`}
                      >
                        <td className="px-4 py-2">
                          <div className="machine-studio-bg h-10 w-16 overflow-hidden rounded-lg p-0.5 ring-1 ring-white/10 transition group-hover:ring-blue-400">
                            <img
                              src={resolveImageUrl(m.image)}
                              alt={m.model}
                              className="machine-studio-img h-full w-full object-contain"
                            />
                          </div>
                        </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-bold text-blue-300">
                      {m.model}
                    </td>
                    <td className="px-4 py-3 font-medium text-white">{m.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-300">
                      {categories.find((c) => c.id === m.category)?.shortName || m.category}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-200">{m.speedLabel}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {m.isHidden ? (
                          <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                            Hidden
                          </span>
                        ) : (
                          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                            Visible
                          </span>
                        )}
                        {m.isLatest && (
                          <span className="rounded-full border border-blue-400/35 bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-blue-200">
                            Latest
                          </span>
                        )}
                        {m.featured && (
                          <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => handleToggleLatest(m)}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition disabled:opacity-45 ${
                          m.isLatest
                            ? "border-blue-400 bg-blue-600 text-white"
                            : "border-white/15 bg-white/5 text-slate-300 hover:border-blue-400 hover:text-blue-200"
                        }`}
                        title={m.isLatest ? "Remove from Latest Hero" : "Show Big in Latest Hero"}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => handleToggleHidden(m)}
                        className={`ml-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full border transition disabled:opacity-45 ${
                          m.isHidden
                            ? "border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30"
                            : "border-white/15 bg-white/5 text-slate-300 hover:border-amber-400 hover:text-amber-200"
                        }`}
                        title={m.isHidden ? "Show on Website" : "Hide from Website"}
                      >
                        {m.isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => openEditMachine(m)}
                        className="ml-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:border-blue-400 hover:text-white disabled:opacity-45"
                        title="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => handleDeleteMachine(m)}
                        className="ml-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:border-red-400 hover:bg-red-500/20 hover:text-red-300 disabled:opacity-45"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Large Hover Image Popup Preview (Desktop) */}
      {hoverPreview && !editorOpen && (
        <div
          style={{ left: hoverPreview.x, top: hoverPreview.y }}
          className="pointer-events-none fixed z-[80] hidden w-[320px] overflow-hidden rounded-3xl border border-blue-400/35 bg-[#0b1224]/95 p-3 shadow-[0_28px_70px_rgba(2,6,23,0.82)] backdrop-blur-xl transition-opacity duration-150 lg:block"
        >
          <div className="machine-studio-bg flex h-[200px] w-full items-center justify-center overflow-hidden rounded-2xl p-3">
            <img
              src={resolveImageUrl(hoverPreview.machine.image)}
              alt={hoverPreview.machine.model}
              className="machine-studio-img max-h-full max-w-full object-contain"
            />
          </div>
          <div className="mt-2.5 px-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-blue-300">
                {hoverPreview.machine.model}
              </span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                {categories.find((c) => c.id === hoverPreview.machine.category)?.shortName ||
                  hoverPreview.machine.category}
              </span>
            </div>
            <div className="mt-0.5 truncate font-display text-sm font-bold text-white">
              {hoverPreview.machine.name}
            </div>
            {hoverPreview.machine.speedLabel && (
              <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                {hoverPreview.machine.speedLabel}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Machine Add / Edit Modal */}
      {editorOpen && (
        <div
          className="modal-backdrop-3d fixed inset-0 z-50 flex items-end justify-center bg-[#020617]/75 p-0 backdrop-blur-md sm:items-center sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false);
          }}
        >
          <div className="modal-dialog-3d flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-[#0b1020]/95 text-slate-100 backdrop-blur-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h3 className="font-display text-lg font-extrabold text-white">
                {editingIsNew ? "Add New Machine" : `Edit ${draft.model}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-full border border-white/15 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMachine} className="grid flex-1 gap-4 overflow-y-auto p-6 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">ID (unique slug) *</label>
                <input
                  value={draft.id}
                  disabled={!editingIsNew}
                  onChange={(e) => setDraft({ ...draft, id: e.target.value })}
                  placeholder="e.g. GDS400-08"
                  className="h-10 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 text-sm text-white disabled:opacity-50"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Model Code *</label>
                <input
                  value={draft.model}
                  onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                  placeholder="e.g. GDS400-08"
                  className="h-10 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 text-sm text-white"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-300">Machine Name *</label>
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="h-10 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 text-sm text-white"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Category</label>
                <select
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  className="h-10 w-full rounded-xl border border-white/15 bg-slate-950/75 px-3 text-sm text-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Power Supply</label>
                <input
                  value={draft.powerSupply}
                  onChange={(e) => setDraft({ ...draft, powerSupply: e.target.value })}
                  className="h-10 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Speed Label</label>
                <input
                  value={draft.speedLabel}
                  onChange={(e) => setDraft({ ...draft, speedLabel: e.target.value })}
                  placeholder="e.g. ≤ 80 pouches/min"
                  className="h-10 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Power Label</label>
                <input
                  value={draft.powerLabel}
                  onChange={(e) => setDraft({ ...draft, powerLabel: e.target.value })}
                  placeholder="e.g. 5.5 kW"
                  className="h-10 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">Weight Label</label>
                <input
                  value={draft.weightLabel}
                  onChange={(e) => setDraft({ ...draft, weightLabel: e.target.value })}
                  placeholder="e.g. 600 kg"
                  className="h-10 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 text-sm text-white"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2 sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-200">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                    className="h-4 w-4 accent-blue-500"
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-200">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.isLatest)}
                    onChange={(e) => setDraft({ ...draft, isLatest: e.target.checked })}
                    className="h-4 w-4 accent-blue-400"
                  />
                  Latest Hero Spotlight
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-amber-300">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.isHidden)}
                    onChange={(e) => setDraft({ ...draft, isHidden: e.target.checked })}
                    className="h-4 w-4 accent-amber-500"
                  />
                  Hidden from public site
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-300">Image URL (or upload a photo)</label>
                <div className="flex items-center gap-2">
                  {draft.image && (
                    <div className="machine-studio-bg h-10 w-14 shrink-0 overflow-hidden rounded-lg p-0.5">
                      <img
                        src={resolveImageUrl(draft.image)}
                        alt={draft.model || "Preview"}
                        className="machine-studio-img h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <input
                    value={draft.image}
                    onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                    className="h-10 flex-1 rounded-xl border border-white/15 bg-slate-950/60 px-3 text-sm text-white"
                  />
                  <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-slate-200 hover:bg-white/15">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImg ? "Uploading..." : "Upload"}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
                {(draft.id === "SZ-580" || draft.id === "GDS210-10" || draft.id === "WP-20") && (
                  <p className="mt-1.5 text-[11px] text-blue-300">
                    Updating this photo also updates the 3D Flagship Scroll Showcase on the homepage.
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-300">Summary</label>
                <textarea
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  className="min-h-[70px] w-full rounded-xl border border-white/15 bg-slate-950/60 p-2.5 text-sm text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-300">Tags (comma-separated)</label>
                <input
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Stainless steel, Servo control"
                  className="h-10 w-full rounded-xl border border-white/15 bg-slate-950/60 px-3 text-sm text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-300">Features (one per line)</label>
                <textarea
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  className="min-h-[76px] w-full rounded-xl border border-white/15 bg-slate-950/60 p-2.5 text-sm text-white"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-white/10 pt-4 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="h-9 rounded-full border border-white/20 bg-white/5 px-4 text-xs font-semibold text-slate-200 hover:bg-white/15"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingMachine}
                  className="h-9 rounded-full bg-blue-600 px-5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-60"
                >
                  {savingMachine ? "Saving..." : editingIsNew ? "Create Machine" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed right-5 top-20 z-[60] max-w-sm rounded-xl border border-white/15 bg-slate-900/95 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl backdrop-blur-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
