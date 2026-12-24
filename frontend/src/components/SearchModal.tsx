"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import type { Category, Machine } from "@/lib/types";
import { resolveImageUrl } from "@/lib/api";

interface SearchModalProps {
  open: boolean;
  machines: Machine[];
  categories: Category[];
  onClose: () => void;
  onSelectMachine: (machine: Machine) => void;
  onFilterCatalog: (query: string) => void;
}

export default function SearchModal({
  open,
  machines,
  categories,
  onClose,
  onSelectMachine,
  onFilterCatalog
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const getCatName = (id: string) =>
    categories.find((c) => c.id === id)?.shortName || id;

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return machines.slice(0, 8);
    return machines.filter((m) => {
      const cat = getCatName(m.category);
      const hay = [
        m.model,
        m.name,
        m.summary,
        m.pouchType,
        cat,
        ...(m.tags || []),
        ...(m.features || [])
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [machines, categories, query]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop-3d fixed inset-0 z-50 flex items-start justify-center bg-[#020617]/75 px-3 pt-14 backdrop-blur-md sm:px-5 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search Mark Device Machines"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog-3d flex max-h-[82svh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0b1020]/95 text-slate-100 shadow-2xl">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
          <Search className="h-5 w-5 shrink-0 text-blue-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && matches.length > 0) {
                onSelectMachine(matches[0]);
                onClose();
              }
            }}
            placeholder="Search machines by model, name, type (e.g. SZ-580, liquid, biscuit...)"
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="rounded-full bg-white/10 p-1 text-slate-300 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-white/15 hover:text-white"
          >
            Esc
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="mb-2 flex items-center justify-between px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <span>
              {query.trim()
                ? `${matches.length} matching ${matches.length === 1 ? "machine" : "machines"}`
                : `Featured Machines (${machines.length} total)`}
            </span>
          </div>

          {matches.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No machines found matching <strong className="text-white">&ldquo;{query}&rdquo;</strong>.
            </div>
          ) : (
            <ul className="space-y-1.5">
              {matches.slice(0, 24).map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectMachine(m);
                      onClose();
                    }}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-transparent bg-white/[0.03] p-2.5 text-left transition hover:border-blue-400/35 hover:bg-white/[0.08]"
                  >
                    <div className="machine-studio-bg h-12 w-16 shrink-0 overflow-hidden rounded-xl p-1">
                      <img
                        src={resolveImageUrl(m.image)}
                        alt={m.model}
                        className="machine-studio-img h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-blue-600/85 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          {m.model}
                        </span>
                        <span className="truncate text-[11px] text-slate-400">
                          {getCatName(m.category)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-sm font-semibold text-white group-hover:text-blue-200">
                        {m.name}
                      </p>
                    </div>
                    <span className="hidden shrink-0 font-mono text-[11px] text-slate-400 sm:inline">
                      {m.speedLabel}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-blue-300" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer action */}
        {query.trim() && matches.length > 0 && (
          <div className="border-t border-white/10 bg-slate-950/60 px-4 py-3 text-right">
            <button
              type="button"
              onClick={() => {
                onFilterCatalog(query.trim());
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-500"
            >
              Show all {matches.length} in Catalog
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
