"use client";

import React, { useState } from "react";
import type { Machine } from "@/lib/types";
import { submitQuote } from "@/lib/api";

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
      onToast("Quote summary ready (start FastAPI backend to save to PostgreSQL)");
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
    <div className="reveal-3d in-view-3d rounded-3xl border border-white/15 bg-slate-900/55 p-7 shadow-card backdrop-blur-2xl">
      <h3 className="font-display text-2xl font-extrabold text-white">Request a Machine Quote</h3>
      <p className="mb-6 mt-1.5 text-sm text-slate-300">
        Submit directly to the Mark Device PostgreSQL backend via FastAPI, and copy a ready-to-share inquiry summary.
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
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="qMachine" className="text-xs font-semibold text-slate-300">
            Machine / Solution of Interest
          </label>
          <select
            id="qMachine"
            value={selectedMachine}
            onChange={(e) => onChangeMachine(e.target.value)}
            className="h-11 rounded-xl border border-white/15 bg-slate-950/75 px-3.5 text-sm text-white outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="General Inquiry / Complete Packaging Line">
              General Inquiry / Complete Packaging Line
            </option>
            {machines.map((m) => {
              const label = `${m.model} — ${m.name}`;
              return (
                <option key={m.id} value={label}>
                  {label}
                </option>
              );
            })}
          </select>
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
              ? `Quote Request #${result.quoteId} saved to PostgreSQL!`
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
