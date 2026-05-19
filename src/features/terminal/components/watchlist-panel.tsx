"use client";

import { Star } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { useMarketQuote } from "@/hooks";
import { getInstrumentById } from "@/services/market/lookup";
import { useUiStore } from "@/store/ui-store";
import { formatPercent, formatPrice } from "@/utils/formatters";

function WatchlistQuoteRow({ instrumentId }: { instrumentId: string }) {
  const instrument = getInstrumentById(instrumentId);
  const quoteQuery = useMarketQuote(instrument?.symbol ?? "");

  if (!instrument) {
    return null;
  }

  const quote = quoteQuery.data;

  return (
    <Link
      href={`/markets/${instrument.slug}`}
      className="flex items-center justify-between rounded-2xl border border-white/6 bg-white/4 px-3 py-3 transition hover:border-cyan-300/18 hover:bg-cyan-300/6"
    >
      <div>
        <div className="flex items-center gap-2">
          <p className="font-display text-sm font-semibold text-slate-100">
            {instrument.symbol}
          </p>
          <Star className="size-3.5 fill-amber-300 text-amber-300" />
        </div>
        <p className="mt-1 text-xs text-muted">{instrument.name}</p>
      </div>
      <div className="text-right">
        <p className="font-mono text-sm font-semibold text-slate-100">
          {quote ? formatPrice(quote.price, instrument.precision.price) : "--"}
        </p>
        {quote ? (
          <p
            className={
              quote.changePercent >= 0
                ? "text-xs font-semibold text-emerald-300"
                : "text-xs font-semibold text-rose-300"
            }
          >
            {formatPercent(quote.changePercent)}
          </p>
        ) : (
          <p className="text-xs text-muted">Loading</p>
        )}
      </div>
    </Link>
  );
}

export function WatchlistPanel() {
  const watchlistIds = useUiStore((state) => state.watchlistIds);

  return (
    <Panel className="rounded-[1.8rem]">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeading
          title="Watchlist"
          description="Pinned markets with live normalized quote reads."
        />
        <Badge tone="info">{watchlistIds.length} assets</Badge>
      </div>

      {watchlistIds.length === 0 ? (
        <EmptyState
          title="No watchlist instruments yet"
          description="Use the universal search to star instruments and track them here."
        />
      ) : (
        <div className="space-y-3">
          {watchlistIds.map((instrumentId) => (
            <WatchlistQuoteRow key={instrumentId} instrumentId={instrumentId} />
          ))}
        </div>
      )}
    </Panel>
  );
}
