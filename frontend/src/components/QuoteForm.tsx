"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import type { Machine } from "@/lib/types";
import { resolveImageUrl, submitQuote } from "@/lib/api";

const GENERAL_LABEL = "General Inquiry / Complete Packaging Line";

interface QuoteFormProps {
  machines: Machine[];
  selectedMachine: string;
  onChangeMachine: (val: string) => void;
  onToast: (msg: string) => void;
}

export default function QuoteForm({ machines, selectedMachine, onChangeMachine, onToast }: QuoteFormProps) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ summary: string; savedToDb: boolean; quoteId?: number } | null>(null);

  // Searchable machine picker state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [machineQuery, setMachineQuery] = useState("");
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!pickerOpen) return;
    const t = window.setTimeout(() => searchInputRef.current?.focus(), 40);
    const onOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("mousedown", onOutside);
    };
  }, [pickerOpen]);

  const filteredMachines = useMemo(() => {
    const q = machineQuery.trim().toLowerCase();
    if (!q) return machines;
    return machines.filter((m) =>
      [m.model, m.name, m.category, m.pouchType, ...(m.tags || [])]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [machines, machineQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      onToast("Please enter your name and phone / WhatsApp number");
      return;
    }

    const summary = [
      "MARK DEVICE — Quote Request (Catalog E202405)",
      `Name: ${name.trim()}`,
      `Company: ${company.trim() || "—"}`,
      `Phone/WhatsApp: ${phone.trim()}`,
      `Email: ${email.trim() || "—"}`,
      `Machine: ${selectedMachine}`,
      `Requirements: ${notes.trim() || "Please share pricing, lead time, and installation details."}`
    ].join("\n");

    setSubmitting(true);
    try {
      const saved = await submitQuote({
        name: name.trim(),
        company: company.trim(),
        phone: phone.trim(),
        email: email.trim(),
        machine: selectedMachine,
        notes: notes.trim()
      });
      setResult({ summary, savedToDb: true, quoteId: saved.id });
      onToast(`Quote #${saved.id} saved to database!`);
    } catch {
      setResult({ summary, savedToDb: false });
      onToast("Quote summary ready (could not reach server to save)");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.summary);
      onToast("Quote summary copied to clipboard");
    } catch {
      onToast("Unable to access clipboard — select and press Ctrl+C");
    }
  };

  const inputClass =
    "h-11 rounded-xl border border-white/15 bg-slate-950/55 px-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20";

  return (
    <div className="reveal-3d in-view-3d rounded-3xl bg-slate-900/60 p-6 shadow-card backdrop-blur-2xl sm:p-7">
      <h3 className="font-display text-2xl font-extrabold text-white">Request a Machine Quote</h3>
      <p className="mb-6 mt-1.5 text-sm text-slate-300">
        Submit your inquiry directly to the Mark Device sales team, and copy a ready-to-share quote summary.
      </p>

      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="qName" className="text-xs font-semibold text-slate-300">Full Name *</label>
          <input
            id="qName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className={inputClass}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="qCompany" className="text-xs font-semibold text-slate-300">Company Name</label>
          <input
            id="qCompany"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company / factory"
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="qPhone" className="text-xs font-semibold text-slate-300">Phone / WhatsApp *</label>
          <input
            id="qPhone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 XXXXX XXXXX"
            className={inputClass}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="qEmail" className="text-xs font-semibold text-slate-300">Email Address</label>
          <input
            id="qEmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputClass}
          />
        </div>

        {/* Searchable Machine Picker */}
        <div ref={pickerRef} className="relative flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="qMachineTrigger" className="text-xs font-semibold text-slate-300">
            Machine / Solution of Interest (Searchable)
          </label>
          <button
            id="qMachineTrigger"
            type="button"
            onClick={() => setPickerOpen((v) => !v)}
            className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-white/15 bg-slate-950/70 px-3.5 text-left text-sm text-white transition hover:border-white/30 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <span className="truncate">{selectedMachine}</span>
            <span className="flex shrink-0 items-center gap-1.5">
              {selectedMachine !== GENERAL_LABEL && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onChangeMachine(GENERAL_LABEL);
                    setMachineQuery("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.stopPropagation();
                      onChangeMachine(GENERAL_LABEL);
                    }
                  }}
                  aria-label="Reset machine selection"
                  className="rounded-full bg-white/10 p-0.5 text-slate-300 hover:bg-white/20 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </span>
              )}
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition ${pickerOpen ? "rotate-180" : ""}`}
              />
            </span>
          </button>

          {pickerOpen && (
            <div className="absolute left-0 right-0 top-[72px] z-30 overflow-hidden rounded-2xl border border-white/15 bg-[#0b1020]/98 shadow-2xl">
              <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2.5">
                <Search className="h-4 w-4 shrink-0 text-blue-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={machineQuery}
                  onChange={(e) => setMachineQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setPickerOpen(false);
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (filteredMachines.length > 0) {
                        const first = filteredMachines[0];
                        onChangeMachine(`${first.model} — ${first.name}`);
                        setPickerOpen(false);
                        setMachineQuery("");
                      }
                    }
                  }}
                  placeholder="Type model or machine name (e.g. SZ-580, liquid, siumai...)"
                  className="w-full bg-transparent text-xs text-white placeholder:text-slate-400 outline-none sm:text-sm"
                />
                {machineQuery && (
                  <button
                    type="button"
                    onClick={() => setMachineQuery("")}
                    className="rounded-full bg-white/10 p-0.5 text-slate-300 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onChangeMachine(GENERAL_LABEL);
                    setPickerOpen(false);
                    setMachineQuery("");
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition sm:text-sm ${
                    selectedMachine === GENERAL_LABEL
                      ? "bg-blue-600/25 text-blue-200"
                      : "text-slate-200 hover:bg-white/10"
                  }`}
                >
                  <span>{GENERAL_LABEL}</span>
                  {selectedMachine === GENERAL_LABEL && <Check className="h-4 w-4 text-blue-300" />}
                </button>

                {filteredMachines.length === 0 ? (
                  <div className="px-3 py-6 text-center text-xs text-slate-400">
                    No matching machines for &ldquo;{machineQuery}&rdquo;
                  </div>
                ) : (
                  filteredMachines.map((m) => {
                    const label = `${m.model} — ${m.name}`;
                    const isSel = selectedMachine === label;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          onChangeMachine(label);
                          setPickerOpen(false);
                          setMachineQuery("");
                        }}
                        className={`mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                          isSel
                            ? "bg-blue-600/25 text-white"
                            : "text-slate-200 hover:bg-white/10"
                        }`}
                      >
                        <div className="machine-studio-bg h-8 w-11 shrink-0 overflow-hidden rounded-md p-0.5">
                          <img
                            src={resolveImageUrl(m.image)}
                            alt={m.model}
                            className="machine-studio-img h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[11px] font-bold text-blue-300">
                              {m.model}
                            </span>
                            <span className="truncate text-[10px] text-slate-400">
                              {m.speedLabel}
                            </span>
                          </div>
                          <div className="truncate text-xs text-slate-100">{m.name}</div>
                        </div>
                        {isSel && <Check className="h-4 w-4 shrink-0 text-blue-300" />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="qNotes" className="text-xs font-semibold text-slate-300">
            Product Details &amp; Target Output
          </label>
          <textarea
            id="qNotes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Pouch/product dimensions, film material, required bags or cartons per minute, power supply preference..."
            className="min-h-[96px] rounded-xl border border-white/15 bg-slate-950/55 p-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <div className="flex flex-wrap gap-2.5 pt-1 sm:col-span-2">
          <button
            type="submit"
            disabled={submitting}
            className="h-11 rounded-full bg-blue-600 px-6 text-sm font-bold text-white shadow-[0_6px_22px_rgba(37,99,235,0.4)] transition hover:bg-blue-500 disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Quote Request"}
          </button>
          <button
            type="button"
            onClick={() => {
              setName("");
              setCompany("");
              setPhone("");
              setEmail("");
              setNotes("");
              setMachineQuery("");
              onChangeMachine(GENERAL_LABEL);
              setResult(null);
            }}
            className="h-11 rounded-full border border-white/20 bg-white/5 px-5 text-sm font-semibold text-slate-200 transition hover:bg-white/15"
          >
            Reset Form
          </button>
        </div>
      </form>

      {result && (
        <div className="mt-5 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
          <p className="font-bold">
            {result.savedToDb
              ? `Quote Request #${result.quoteId} submitted successfully!`
              : "Quote summary prepared!"}
          </p>
          <pre className="my-2.5 whitespace-pre-wrap rounded-xl border border-white/10 bg-slate-950/60 p-3 font-mono text-xs text-slate-200">
            {result.summary}
          </pre>
          <button
            type="button"
            onClick={handleCopy}
            className="h-8 rounded-full bg-white px-4 text-xs font-bold text-slate-950 transition hover:bg-blue-50"
          >
            Copy Summary
          </button>
        </div>
      )}
    </div>
  );
}
