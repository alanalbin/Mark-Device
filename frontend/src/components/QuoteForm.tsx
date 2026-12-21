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
      // Graceful offline/local preview fallback if FastAPI backend isn't running yet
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

  return (
    <div className="reveal-3d in-view-3d rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
      <h3 className="font-display text-2xl font-extrabold text-slate-900">Request a Machine Quote</h3>
      <p className="mb-6 mt-1.5 text-sm text-slate-500">
        Submit directly to the Mark Device PostgreSQL backend via FastAPI, and copy a ready-to-share inquiry summary.
      </p>

      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="qName" className="text-xs font-semibold text-slate-700">Full Name *</label>
          <input
            id="qName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="h-11 rounded-md border border-slate-300 px-3 text-sm outline-none transition focus:border-md-orange focus:ring-2 focus:ring-md-orange/15"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="qCompany" className="text-xs font-semibold text-slate-700">Company Name</label>
          <input
            id="qCompany"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company / factory"
            className="h-11 rounded-md border border-slate-300 px-3 text-sm outline-none transition focus:border-md-orange focus:ring-2 focus:ring-md-orange/15"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="qPhone" className="text-xs font-semibold text-slate-700">Phone / WhatsApp *</label>
          <input
            id="qPhone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 XXXXX XXXXX"
            className="h-11 rounded-md border border-slate-300 px-3 text-sm outline-none transition focus:border-md-orange focus:ring-2 focus:ring-md-orange/15"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="qEmail" className="text-xs font-semibold text-slate-700">Email Address</label>
          <input
            id="qEmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="h-11 rounded-md border border-slate-300 px-3 text-sm outline-none transition focus:border-md-orange focus:ring-2 focus:ring-md-orange/15"
          />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="qMachine" className="text-xs font-semibold text-slate-700">
            Machine / Solution of Interest
          </label>
          <select
            id="qMachine"
            value={selectedMachine}
            onChange={(e) => onChangeMachine(e.target.value)}
            className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-md-orange focus:ring-2 focus:ring-md-orange/15"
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
          <label htmlFor="qNotes" className="text-xs font-semibold text-slate-700">
            Product Details &amp; Target Output
          </label>
          <textarea
            id="qNotes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Pouch/product dimensions, film material, required bags or cartons per minute, power supply preference..."
            className="min-h-[96px] rounded-md border border-slate-300 p-3 text-sm outline-none transition focus:border-md-orange focus:ring-2 focus:ring-md-orange/15"
          />
        </div>
        <div className="flex flex-wrap gap-2.5 pt-1 sm:col-span-2">
          <button
            type="submit"
            disabled={submitting}
            className="h-11 rounded-md bg-md-orange px-5 text-sm font-semibold text-white transition hover:bg-md-orange-hover disabled:opacity-60"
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
            className="h-11 rounded-md border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Reset Form
          </button>
        </div>
      </form>

      {result && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <p className="font-bold">
            {result.savedToDb
              ? `Quote Request #${result.quoteId} saved to PostgreSQL!`
              : "Quote summary prepared!"}
          </p>
          <pre className="my-2.5 whitespace-pre-wrap rounded-md border border-emerald-200 bg-white p-3 font-mono text-xs text-slate-800">
            {result.summary}
          </pre>
          <button
            type="button"
            onClick={handleCopy}
            className="h-8 rounded-md bg-slate-900 px-3.5 text-xs font-semibold text-white transition hover:bg-md-blue"
          >
            Copy Summary
          </button>
        </div>
      )}
    </div>
  );
}
