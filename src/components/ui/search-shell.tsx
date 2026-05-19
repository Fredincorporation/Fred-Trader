"use client";

import { Search, Sparkles, Star } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { instrumentRegistry } from "@/services/market/instrument-registry";
import { useUiStore } from "@/store/ui-store";
import { assetClassLabels } from "@/utils/constants";
import { cn } from "@/utils/cn";

export function SearchShell() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const setSelectedInstrumentId = useUiStore((state) => state.setSelectedInstrumentId);
  const watchlistIds = useUiStore((state) => state.watchlistIds);
  const toggleWatchlistItem = useUiStore((state) => state.toggleWatchlistItem);

  const filteredInstruments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return instrumentRegistry.slice(0, 8);
    }

    return instrumentRegistry
      .filter((instrument) => {
        return (
          instrument.symbol.toLowerCase().includes(normalizedQuery) ||
          instrument.name.toLowerCase().includes(normalizedQuery) ||
          instrument.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery)) ||
          assetClassLabels[instrument.assetClass].toLowerCase().includes(normalizedQuery)
        );
      })
      .slice(0, 10);
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <div className="surface-panel flex h-12 items-center gap-3 rounded-full px-4">
        <Search className="size-4 text-cyan-300" />
        <input
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          placeholder="Search forex, metals, indices, crypto, commodities, stocks"
          className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-muted"
        />
        <div className="hidden items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted md:flex">
          <Sparkles className="size-3.5 text-cyan-300" />
          Universal search
        </div>
      </div>

      {isOpen ? (
        <div className="surface-panel-strong absolute inset-x-0 top-[calc(100%+12px)] z-30 rounded-[1.6rem] p-3">
          <div className="mb-2 flex items-center justify-between px-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Instruments
            </p>
            <p className="text-xs text-muted">{filteredInstruments.length} results</p>
          </div>
          <div className="space-y-2">
            {filteredInstruments.map((instrument) => {
              const isStarred = watchlistIds.includes(instrument.id);

              return (
                <div
                  key={instrument.id}
                  className="flex items-center gap-2 rounded-2xl border border-white/6 bg-white/4 px-3 py-3 transition hover:border-cyan-300/18 hover:bg-cyan-300/6"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedInstrumentId(instrument.id);
                      setQuery(instrument.symbol);
                      setIsOpen(false);
                      router.push(`/markets/${instrument.slug}`);
                    }}
                    className="flex flex-1 items-center justify-between text-left"
                  >
                    <div className="space-y-1">
                      <p className="font-display text-sm font-semibold text-slate-100">
                        {instrument.symbol}
                      </p>
                      <p className="text-xs text-muted">{instrument.name}</p>
                    </div>
                    <Badge tone="info">{assetClassLabels[instrument.assetClass]}</Badge>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWatchlistItem(instrument.id)}
                    className={cn(
                      "rounded-full p-2 transition",
                      isStarred
                        ? "bg-amber-300/14 text-amber-300"
                        : "bg-white/6 text-slate-400 hover:text-amber-300",
                    )}
                    aria-label="Toggle watchlist"
                  >
                    <Star className={cn("size-4", isStarred && "fill-amber-300")} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
