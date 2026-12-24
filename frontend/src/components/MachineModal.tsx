"use client";

import { useEffect } from "react";
import { X, Check } from "lucide-react";
import type { Category, Machine } from "@/lib/types";
import { resolveImageUrl } from "@/lib/api";

interface MachineModalProps {
  machine: Machine | null;
  category?: Category;
  isCompared: boolean;
  onClose: () => void;
  onToggleCompare: (id: string) => void;
  onRequestQuote: (machine: Machine) => void;
}

export default function MachineModal({
  machine,
  category,
  isCompared,
  onClose,
  onToggleCompare,
  onRequestQuote
}: MachineModalProps) {
  useEffect(() => {
    if (!machine) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [machine, onClose]);

  if (!machine) return null;

  return (
    <div
      className="modal-backdrop-3d fixed inset-0 z-50 flex items-end justify-center bg-[#020617]/75 p-0 backdrop-blur-md sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog-3d flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-[#0b1020]/92 text-slate-100 backdrop-blur-2xl sm:max-h-[90vh] sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:items-center sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-blue-600 px-3 py-1 font-mono text-xs font-bold tracking-wide text-white">
              {machine.model}
            </span>
            <h3 className="font-display text-lg font-extrabold text-white md:text-xl">
              {machine.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mb-6 grid gap-6 md:grid-cols-2">
            <div className="machine-studio-bg modal-stagger-1 rounded-2xl p-4">
              <img
                src={resolveImageUrl(machine.image)}
                alt={`${machine.model} ${machine.name}`}
                className="machine-studio-img aspect-[4/3] w-full object-contain"
              />
            </div>
            <div className="modal-stagger-2">
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-400">
                {category?.name || "Mark Device Machinery"}
              </p>
              <p className="mb-4 text-sm leading-relaxed text-slate-300">{machine.summary}</p>
              <ul className="mb-5 space-y-2">
                {machine.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm font-medium text-slate-100">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-blue-400/30 bg-blue-500/20 text-blue-300">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <div className="rounded-2xl border border-white/10 bg-slate-950/55 p-3.5">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Compatible Format / Application
                </span>
                <p className="text-sm font-medium text-white">{machine.pouchType}</p>
              </div>
            </div>
          </div>

          <h4 className="mb-2.5 text-xs font-bold uppercase tracking-widest text-slate-400">
            Technical Specifications
          </h4>
          <div className="modal-stagger-3 overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/45">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-blue-600/85 text-xs font-bold tracking-wide text-white">
                  <th className="whitespace-nowrap px-4 py-2.5">Specifications</th>
                  {machine.specHeaders.map((h) => (
                    <th key={h} className="whitespace-nowrap px-4 py-2.5">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {machine.specs.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 1 ? "bg-white/[0.03]" : "bg-transparent"}>
                    <th className="whitespace-nowrap border-b border-white/[0.07] px-4 py-2.5 font-semibold text-slate-300">
                      {row[0]}
                    </th>
                    {row.slice(1).map((val, j) => (
                      <td
                        key={j}
                        className="border-b border-white/[0.07] px-4 py-2.5 font-mono text-xs text-white"
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-white/10 bg-slate-950/55 px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={() => onToggleCompare(machine.id)}
            className={`h-10 rounded-full border px-4 text-xs font-semibold transition sm:h-9 ${
              isCompared
                ? "border-blue-400 bg-blue-600 text-white"
                : "border-white/20 bg-white/5 text-slate-200 hover:border-blue-400 hover:text-white"
            }`}
          >
            {isCompared ? "✓ Added to Comparison" : "+ Add to Comparison"}
          </button>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-full border border-white/20 bg-white/5 px-4 text-xs font-semibold text-slate-200 transition hover:bg-white/15 sm:h-9"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestQuote(machine);
              }}
              className="h-10 truncate rounded-full bg-white px-4 text-xs font-bold text-slate-950 transition hover:bg-blue-50 sm:h-9 sm:px-5"
            >
              Quote {machine.model}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
