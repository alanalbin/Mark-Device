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
      className="modal-backdrop-3d fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog-3d flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl bg-white sm:max-h-[90vh] sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:items-center sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-md-blue px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-white">
              {machine.model}
            </span>
            <h3 className="font-display text-lg font-extrabold text-slate-900 md:text-xl">
              {machine.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mb-6 grid gap-6 md:grid-cols-2">
            <div className="modal-stagger-1 rounded-xl border border-slate-200 bg-white p-4">
              <img
                src={resolveImageUrl(machine.image)}
                alt={`${machine.model} ${machine.name}`}
                className="aspect-[4/3] w-full object-contain"
              />
            </div>
            <div className="modal-stagger-2">
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-md-orange">
                {category?.name || "Mark Device Machinery"}
              </p>
              <p className="mb-4 text-sm leading-relaxed text-slate-600">{machine.summary}</p>
              <ul className="mb-5 space-y-2">
                {machine.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm font-medium text-slate-800">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-md-orange-soft text-md-orange">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Compatible Format / Application
                </span>
                <p className="text-sm font-medium text-slate-900">{machine.pouchType}</p>
              </div>
            </div>
          </div>

          <h4 className="mb-2.5 text-xs font-bold uppercase tracking-widest text-slate-500">
            Technical Specifications
          </h4>
          <div className="modal-stagger-3 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-md-orange text-xs font-bold tracking-wide text-white">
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
                  <tr key={idx} className={idx % 2 === 1 ? "bg-slate-50" : "bg-white"}>
                    <th className="whitespace-nowrap border-b border-slate-200 px-4 py-2.5 font-semibold text-slate-600">
                      {row[0]}
                    </th>
                    {row.slice(1).map((val, j) => (
                      <td
                        key={j}
                        className="border-b border-slate-200 px-4 py-2.5 font-mono text-xs text-slate-900"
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

        <div className="flex flex-col gap-2.5 border-t border-slate-200 bg-slate-50 px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={() => onToggleCompare(machine.id)}
            className={`h-10 rounded-md border px-3.5 text-xs font-semibold transition sm:h-9 ${
              isCompared
                ? "border-md-blue bg-md-blue text-white"
                : "border-slate-300 bg-white text-slate-700 hover:border-md-blue hover:text-md-blue"
            }`}
          >
            {isCompared ? "✓ Added to Comparison" : "+ Add to Comparison"}
          </button>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-md border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 sm:h-9"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestQuote(machine);
              }}
              className="h-10 truncate rounded-md bg-md-orange px-3 text-xs font-semibold text-white transition hover:bg-md-orange-hover sm:h-9 sm:px-4"
            >
              Quote {machine.model}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
