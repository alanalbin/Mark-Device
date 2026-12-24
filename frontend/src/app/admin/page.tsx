"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, LogOut, Pencil, Plus, RefreshCw, Sparkles, Trash2, Upload, X } from "lucide-react";
import type { Category, Machine, QuoteResponse } from "@/lib/types";
import Scene3D from "@/components/Scene3D";
import TiltCard from "@/components/TiltCard";
import {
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
  const [toast, setToast] = useState<string | null>(null);

  // Machine editor modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingIsNew, setEditingIsNew] = useState(true);
  const [draft, setDraft] = useState<Machine>(EMPTY_MACHINE);
  const [tagsText, setTagsText] = useState("");
  const [featuresText, setFeaturesText] = useState("");
  const [savingMachine, setSavingMachine] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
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
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to load data");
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
    } catch {
      showToast("Failed to update status");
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
    if (!file || !token) return;
    setUploadingImg(true);
    try {
      const res = await uploadAdminImage(token, file);
      setDraft((d) => ({ ...d, image: res.url }));
      showToast("Image uploaded to Supabase Storage!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!draft.id.trim() || !draft.model.trim() || !draft.name.trim()) {
      showToast("ID, Model, and Name are required");
      return;
    }
    const payload: Machine = {
      ...draft,
      id: draft.id.trim(),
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
        setMachines((prev) => [created, ...prev]);
        showToast(`Created ${created.model}`);
      } else {
        const updated = await updateAdminMachine(token, payload);
        setMachines((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        showToast(`Updated ${updated.model}`);
      }
      setEditorOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingMachine(false);
    }
  };

  const handleDeleteMachine = async (m: Machine) => {
    if (!token) return;
    if (!window.confirm(`Delete "${m.model} — ${m.name}" from the catalog?`)) return;
    try {
      await deleteAdminMachine(token, m.id);
      setMachines((prev) => prev.filter((x) => x.id !== m.id));
      showToast(`Deleted ${m.model}`);
    } catch {
      showToast("Failed to delete machine");
    }
  };

  const handleToggleHidden = async (m: Machine) => {
    if (!token) return;
    const nextHidden = !m.isHidden;
    try {
      const updated = await setAdminMachineVisibility(token, m.id, nextHidden);
      setMachines((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      showToast(nextHidden ? `${m.model} hidden from website` : `${m.model} is now visible on website`);
    } catch {
      showToast("Failed to update visibility");
    }
  };

  const handleToggleLatest = async (m: Machine) => {
    if (!token) return;
    const nextLatest = !m.isLatest;
    try {
      const updated = await setAdminMachineLatest(token, m.id, nextLatest);
      setMachines((prev) =>
        prev.map((x) =>
          x.id === updated.id ? updated : nextLatest ? { ...x, isLatest: false } : x
        )
      );
      showToast(nextLatest ? `${m.model} set as Latest Hero Showcase!` : `Removed Latest tag from ${m.model}`);
    } catch {
      showToast("Failed to update latest spotlight");
    }
  };

  // Loading check
  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf9f7] text-sm text-slate-500">
        Checking admin session...
      </div>
    );
  }

  // ============================== LOGIN SCREEN (ONLY Email + Password) ==============================
  if (!token) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#faf9f7]/55 via-white/30 to-[#f1efe9]/55 px-4 py-12">
        <Scene3D />
        <TiltCard maxDeg={5} className="modal-dialog-3d relative z-10 w-full max-w-md rounded-2xl border border-stone-200 bg-white/95 p-8 shadow-2xl backdrop-blur-md">
          <div className="mb-6 flex flex-col items-center text-center">
            <img
              src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
              alt="MARK DEVICE"
              className="mb-4 h-12 w-auto max-w-[230px] object-contain"
            />
            <h1 className="font-display text-2xl font-extrabold text-slate-900">Admin Login</h1>
            <p className="mt-1 text-xs text-slate-500">Sign in with your Mark Device administrator credentials.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            <div>
              <label htmlFor="adminEmail" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <input
                id="adminEmail"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="markknr@gmail.com"
                className="h-11 w-full rounded-md border border-slate-300 px-3 text-sm outline-none transition focus:border-md-orange focus:ring-2 focus:ring-md-orange/15"
                required
              />
            </div>

            <div>
              <label htmlFor="adminPassword" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password
              </label>
              <input
                id="adminPassword"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="h-11 w-full rounded-md border border-slate-300 px-3 text-sm outline-none transition focus:border-md-orange focus:ring-2 focus:ring-md-orange/15"
                required
              />
            </div>

            {loginError && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="h-11 w-full rounded-md bg-md-orange text-sm font-semibold text-white transition hover:bg-md-orange-hover disabled:opacity-60"
            >
              {loggingIn ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-md-blue"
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
    <div className="min-h-screen bg-[#faf9f7]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 text-slate-900 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-3">
            <Link href="/" className="shrink-0">
              <img
                src={resolveImageUrl("/images/pdf/mark-device-logo.png")}
                alt="MARK DEVICE"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <span className="rounded bg-md-blue-soft px-2 py-0.5 font-mono text-[11px] font-bold text-md-blue">
              ADMIN
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-medium text-slate-500 sm:inline">{adminEmail}</span>
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-stone-100 sm:gap-1.5 sm:px-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1 rounded-md bg-md-dark px-2.5 text-xs font-semibold text-white hover:bg-red-600 sm:gap-1.5 sm:px-3"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">
        {/* KPI Cards */}
        <div className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[
            ["Total Quotes", quotes.length, "text-md-blue"],
            ["New Quote Leads", newQuotesCount, "text-blue-600"],
            ["Catalog Machines", machines.length, "text-slate-900"],
            ["Hidden Machines", hiddenCount, "text-amber-600"]
          ].map(([label, val, color]) => (
            <div key={String(label)} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>
              <strong className={`mt-1 block font-display text-3xl font-extrabold ${color}`}>{val}</strong>
            </div>
          ))}
        </div>

        {/* Tabs & Actions */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab("quotes")}
              className={`rounded-md px-4 py-2 text-xs font-semibold transition ${
                tab === "quotes" ? "bg-md-orange text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              Quote Requests ({quotes.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("machines")}
              className={`rounded-md px-4 py-2 text-xs font-semibold transition ${
                tab === "machines" ? "bg-md-orange text-white" : "text-slate-600 hover:bg-slate-50"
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
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`} />
              Refresh
            </button>
            {tab === "machines" && (
              <button
                type="button"
                onClick={openNewMachine}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-md-orange px-3.5 text-xs font-semibold text-white hover:bg-md-orange-hover"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Machine
              </button>
            )}
          </div>
        </div>

        {/* Tab Content: Quotes */}
        {tab === "quotes" ? (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            {quotes.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No quote requests yet. Inquiries submitted from the website will appear here automatically.
              </div>
            ) : (
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-md-dark text-[11px] font-bold uppercase tracking-wider text-white">
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Machine</th>
                    <th className="px-4 py-3">Notes</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {quotes.map((q) => (
                    <tr key={q.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">#{q.id}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{q.name}</div>
                        <div className="text-xs text-slate-500">{q.company || "—"}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="font-mono font-semibold text-md-blue">{q.phone}</div>
                        <div className="text-slate-500">{q.email || "—"}</div>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-800">{q.machine_interest}</td>
                      <td className="max-w-xs px-4 py-3 text-xs text-slate-600">{q.notes || "—"}</td>
                      <td className="px-4 py-3">
                        <select
                          value={q.status}
                          onChange={(e) =>
                            handleQuoteStatus(q.id, e.target.value as "new" | "contacted" | "quoted" | "closed")
                          }
                          className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                            q.status === "new"
                              ? "border-amber-300 bg-amber-50 text-amber-800"
                              : q.status === "quoted"
                                ? "border-blue-300 bg-blue-50 text-blue-800"
                                : q.status === "closed"
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                  : "border-slate-300 bg-slate-50 text-slate-700"
                          }`}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="quoted">Quoted</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-500">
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
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-md-dark text-[11px] font-bold uppercase tracking-wider text-white">
                  <th className="px-4 py-3">Photo</th>
                  <th className="px-4 py-3">Model</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Speed</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {machines.map((m) => (
                  <tr key={m.id} className={`border-b border-slate-100 hover:bg-slate-50 ${m.isHidden ? "bg-amber-50/40 opacity-80" : ""}`}>
                    <td className="px-4 py-2">
                      <img
                        src={resolveImageUrl(m.image)}
                        alt={m.model}
                        className="h-10 w-16 rounded border border-slate-200 bg-white object-contain p-0.5"
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-bold text-md-blue">
                      {m.model}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{m.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {categories.find((c) => c.id === m.category)?.shortName || m.category}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">{m.speedLabel}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {m.isHidden ? (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            Hidden
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            Visible
                          </span>
                        )}
                        {m.isLatest && (
                          <span className="rounded-full bg-md-dark px-2 py-0.5 text-[11px] font-semibold text-blue-300">
                            Latest
                          </span>
                        )}
                        {m.featured && (
                          <span className="rounded-full bg-md-orange-soft px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleLatest(m)}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition ${
                          m.isLatest
                            ? "border-md-blue bg-md-dark text-blue-300"
                            : "border-slate-200 text-slate-500 hover:border-md-blue hover:text-md-blue"
                        }`}
                        title={m.isLatest ? "Remove from Latest Hero" : "Show Big in Latest Hero"}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleHidden(m)}
                        className={`ml-1.5 inline-flex h-8 w-8 items-center justify-center rounded-md border transition ${
                          m.isHidden
                            ? "border-amber-400 bg-amber-50 text-amber-700 hover:bg-amber-100"
                            : "border-slate-200 text-slate-600 hover:border-amber-400 hover:text-amber-700"
                        }`}
                        title={m.isHidden ? "Show on Website" : "Hide from Website"}
                      >
                        {m.isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditMachine(m)}
                        className="ml-1.5 inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:border-md-blue hover:text-md-blue"
                        title="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMachine(m)}
                        className="ml-1.5 inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Machine Add / Edit Modal */}
      {editorOpen && (
        <div
          className="modal-backdrop-3d fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false);
          }}
        >
          <div className="modal-dialog-3d flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                {editingIsNew ? "Add New Machine" : `Edit ${draft.model}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-full border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMachine} className="grid flex-1 gap-4 overflow-y-auto p-6 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">ID (unique slug) *</label>
                <input
                  value={draft.id}
                  disabled={!editingIsNew}
                  onChange={(e) => setDraft({ ...draft, id: e.target.value })}
                  placeholder="e.g. GDS400-08"
                  className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm disabled:bg-slate-100"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Model Code *</label>
                <input
                  value={draft.model}
                  onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                  placeholder="e.g. GDS400-08"
                  className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Machine Name *</label>
                <input
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
                <select
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Power Supply</label>
                <input
                  value={draft.powerSupply}
                  onChange={(e) => setDraft({ ...draft, powerSupply: e.target.value })}
                  className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Speed Label</label>
                <input
                  value={draft.speedLabel}
                  onChange={(e) => setDraft({ ...draft, speedLabel: e.target.value })}
                  placeholder="e.g. ≤ 80 pouches/min"
                  className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Power Label</label>
                <input
                  value={draft.powerLabel}
                  onChange={(e) => setDraft({ ...draft, powerLabel: e.target.value })}
                  placeholder="e.g. 5.5 kW"
                  className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Weight Label</label>
                <input
                  value={draft.weightLabel}
                  onChange={(e) => setDraft({ ...draft, weightLabel: e.target.value })}
                  placeholder="e.g. 600 kg"
                  className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2 sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={draft.featured}
                    onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                    className="h-4 w-4 accent-md-orange"
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.isLatest)}
                    onChange={(e) => setDraft({ ...draft, isLatest: e.target.checked })}
                    className="h-4 w-4 accent-md-blue"
                  />
                  Latest Hero Spotlight
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-amber-800">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.isHidden)}
                    onChange={(e) => setDraft({ ...draft, isHidden: e.target.checked })}
                    className="h-4 w-4 accent-amber-600"
                  />
                  Hidden from public site
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Image URL (or upload to Supabase)</label>
                <div className="flex gap-2">
                  <input
                    value={draft.image}
                    onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                    className="h-10 flex-1 rounded-md border border-slate-300 px-3 text-sm"
                  />
                  <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImg ? "Uploading..." : "Upload"}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Summary</label>
                <textarea
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  className="min-h-[70px] w-full rounded-md border border-slate-300 p-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Tags (comma-separated)</label>
                <input
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Stainless steel, Servo control"
                  className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Features (one per line)</label>
                <textarea
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  className="min-h-[76px] w-full rounded-md border border-slate-300 p-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="h-9 rounded-md border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingMachine}
                  className="h-9 rounded-md bg-md-orange px-5 text-xs font-semibold text-white hover:bg-md-orange-hover disabled:opacity-60"
                >
                  {savingMachine ? "Saving..." : editingIsNew ? "Create Machine" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed right-5 top-20 z-50 rounded-md bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
