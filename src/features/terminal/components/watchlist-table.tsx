"use client";

import { BellDot } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { useMarketQuote } from "@/hooks";
import { getInstrumentById } from "@/services/market/lookup";
import { useUiStore } from "@/store/ui-store";
import { formatPercent, formatPrice } from "@/utils/formatters";

function WatchlistTableRow({ instrumentId }: { instrumentId: string }) {
  const instrument = getInstrumentById(instrumentId);
  const quoteQuery = useMarketQuote(instrument?.symbol ?? "");

  if (!instrument) {
    return null;
  }

  const quote = quoteQuery.data;

  return (
    <Link
      href={`/markets/${instrument.slug}`}
      className="grid grid-cols-[1.4fr_1fr_1fr_1fr] gap-3 border-b border-white/6 px-4 py-4 text-sm transition last:border-b-0 hover:bg-white/5"
    >
      <div>
        <p className="font-display font-semibold text-slate-100">{instrument.symbol}</p>
        <p className="mt-1 text-xs text-muted">{instrument.name}</p>
      </div>
      <span className="font-mono text-slate-100">
        {quote ? formatPrice(quote.price, instrument.precision.price) : "--"}
      </span>
      <span
        className={
          quote && quote.changePercent >= 0
            ? "font-semibold text-emerald-300"
            : "font-semibold text-rose-300"
        }
      >
        {quote ? formatPercent(quote.changePercent) : "--"}
      </span>
      <span className="text-muted">{instrument.exchange}</span>
    </Link>
  );
}

export function WatchlistTable() {
  const watchlistIds = useUiStore((state) => state.watchlistIds);

  return (
    <Panel className="rounded-[2rem]">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <SectionHeading
          title="Saved Instruments"
          description="Favorites persist locally today and can sync into Supabase-backed watchlists when authentication is configured."
        />
        <Badge tone="info">{watchlistIds.length} tracked</Badge>
      </div>

      {watchlistIds.length === 0 ? (
        <EmptyState
          title="No symbols saved yet"
          description="Star instruments from search to build a cross-asset watchlist."
          icon={<BellDot className="size-5" />}
        />
      ) : (
        <div className="overflow-hidden rounded-[1.6rem] border border-white/6">
          <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr] gap-3 border-b border-white/6 bg-white/4 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            <span>Instrument</span>
            <span>Price</span>
            <span>Change</span>
            <span>Venue</span>
          </div>
          <div>
            {watchlistIds.map((instrumentId) => (
              <WatchlistTableRow key={instrumentId} instrumentId={instrumentId} />
            ))}
          </div>
        </div>
      )}
    </Panel>
  );
}
