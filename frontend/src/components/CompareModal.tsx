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
      className="modal-backdrop-3d fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog-3d flex max-h-[92svh] w-full max-w-6xl flex-col overflow-hidden rounded-t-2xl bg-white sm:max-h-[90vh] sm:rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-md-orange px-2.5 py-1 font-mono text-xs font-bold text-white">
              COMPARE
            </span>
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              Side-by-Side Specification Comparison
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-md-orange text-xs font-bold text-white">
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
                  <tr key={label} className={i % 2 === 1 ? "bg-slate-50" : "bg-white"}>
                    <th className="whitespace-nowrap border-b border-slate-200 px-4 py-2.5 font-semibold text-slate-600">
                      {label}
                    </th>
                    {machines.map((m) => (
                      <td key={m.id} className="border-b border-slate-200 px-4 py-2.5 text-slate-800">
                        {fn(m)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th className="px-4 py-3 font-semibold text-slate-600">Action</th>
                  {machines.map((m) => (
                    <td key={m.id} className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onRequestQuote(m);
                        }}
                        className="h-8 rounded-md bg-md-orange px-3 text-xs font-semibold text-white transition hover:bg-md-orange-hover"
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

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3.5 text-xs text-slate-500">
          <span>Select up to 4 machines from the catalog to compare key specifications.</span>
          <button
            type="button"
            onClick={onClose}
            className="h-8 rounded-md border border-slate-300 bg-white px-4 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
