"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import type { Category, Machine } from "@/lib/types";

interface CompareModalProps {
  open: boolean;
  machines: Machine[];
  categories: Category[];
  onClose: () => void;
  onRequestQuote: (machine: Machine) => void;
}

export default function CompareModal({
  open,
  machines,
  categories,
  onClose,
  onRequestQuote
}: CompareModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const getCatName = (id: string) => categories.find((c) => c.id === id)?.shortName || id;

  const rows: [string, (m: Machine) => string][] = [
    ["Category", (m) => getCatName(m.category)],
    ["Speed Range", (m) => m.speedLabel],
    ["Power Rating", (m) => m.powerLabel],
    ["Power Supply", (m) => m.powerSupply],
    ["Machine Weight", (m) => m.weightLabel],
    ["Variants / Models", (m) => (m.variants ? `${m.variants} configurations` : "Single model")],
    ["Format / Application", (m) => m.pouchType],
    ["Key Features", (m) => m.features.join(" · ")]
  ];

  return (
    <div
      className="modal-backdrop-3d fixed inset-0 z-50 flex items-end justify-center bg-[#020617]/75 p-0 backdrop-blur-md sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog-3d flex max-h-[92svh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-[#0b1020]/92 text-slate-100 backdrop-blur-2xl sm:max-h-[90vh] sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-blue-600 px-3 py-1 font-mono text-xs font-bold text-white">
              COMPARE
            </span>
            <h3 className="font-display text-lg font-extrabold text-white">
              Side-by-Side Specification Comparison
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/45">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-blue-600/85 text-xs font-bold text-white">
                  <th className="px-4 py-3">Specification</th>
                  {machines.map((m) => (
                    <th key={m.id} className="px-4 py-3">
                      <div className="font-mono">{m.model}</div>
                      <div className="mt-0.5 text-[11px] font-medium opacity-90">{m.name}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, fn], i) => (
                  <tr key={label} className={i % 2 === 1 ? "bg-white/[0.03]" : "bg-transparent"}>
                    <th className="whitespace-nowrap border-b border-white/[0.07] px-4 py-2.5 font-semibold text-slate-300">
                      {label}
                    </th>
                    {machines.map((m) => (
                      <td key={m.id} className="border-b border-white/[0.07] px-4 py-2.5 text-slate-100">
                        {fn(m)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th className="px-4 py-3 font-semibold text-slate-300">Action</th>
                  {machines.map((m) => (
                    <td key={m.id} className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onRequestQuote(m);
                        }}
                        className="h-8 rounded-full bg-white px-3.5 text-xs font-bold text-slate-950 transition hover:bg-blue-50"
                      >
                        Quote {m.model}
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-slate-950/55 px-6 py-3.5 text-xs text-slate-400">
          <span>Select up to 4 machines from the catalog to compare key specifications.</span>
          <button
            type="button"
            onClick={onClose}
            className="h-8 rounded-full border border-white/20 bg-white/5 px-4 font-semibold text-slate-200 hover:bg-white/15"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
