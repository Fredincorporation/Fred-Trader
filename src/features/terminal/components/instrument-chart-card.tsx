"use client";

import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Radio } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { useLiveMarketStream, useMarketCandles, useMarketQuote } from "@/hooks";
import { summarizeIndicators } from "@/indicators";
import { getInstrumentById } from "@/services/market/lookup";
import { useUiStore } from "@/store/ui-store";
import type { MarketCandle, QuoteSnapshot } from "@/types";
import { formatPercent, formatPrice } from "@/utils/formatters";

import { TradingChart } from "@/features/terminal/components/trading-chart";

interface InstrumentChartCardProps {
  instrumentId: string;
}

export function InstrumentChartCard({ instrumentId }: InstrumentChartCardProps) {
  const instrument = getInstrumentById(instrumentId);
  const timeframe = useUiStore((state) => state.activeTimeframe);
  const indicators = useUiStore((state) => state.indicators);
  const setSelectedInstrumentId = useUiStore((state) => state.setSelectedInstrumentId);
  const [liveQuote, setLiveQuote] = useState<QuoteSnapshot | null>(null);
  const [liveCandle, setLiveCandle] = useState<MarketCandle | null>(null);
  const candlesQuery = useMarketCandles(instrument?.symbol ?? "", timeframe);
  const quoteQuery = useMarketQuote(instrument?.symbol ?? "");

  useLiveMarketStream({
    symbol: instrument?.symbol ?? "",
    timeframe,
    onQuote: (quote) => setLiveQuote(quote),
    onCandle: (candle) => setLiveCandle(candle),
  });

  const candles = useMemo(() => {
    const base = candlesQuery.data ?? [];

    if (!liveCandle) {
      return base;
    }

    if (base.length === 0) {
      return [liveCandle];
    }

    const latest = base.at(-1);

    if (latest && latest.time === liveCandle.time) {
      return [...base.slice(0, -1), liveCandle];
    }

    return [...base.slice(-249), liveCandle];
  }, [candlesQuery.data, liveCandle]);

  const quote = liveQuote ?? quoteQuery.data;
  const indicatorSummary = useMemo(() => summarizeIndicators(candles), [candles]);

  if (!instrument) {
    return null;
  }

  return (
    <Panel elevated className="rounded-[1.9rem] p-5">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="info">{instrument.symbol}</Badge>
            <Badge tone="neutral">{instrument.assetClass}</Badge>
            <Badge tone="neutral">{timeframe}</Badge>
          </div>
          <button
            type="button"
            onClick={() => setSelectedInstrumentId(instrument.id)}
            className="text-left"
          >
            <h3 className="font-display text-2xl font-semibold text-slate-100">
              {instrument.name}
            </h3>
          </button>
          <p className="text-sm text-muted">{instrument.description}</p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-white/6 bg-white/4 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Last price
            </p>
            <p className="mt-2 font-display text-xl font-semibold text-slate-100">
              {quote ? formatPrice(quote.price, instrument.precision.price) : "--"}
            </p>
            {quote ? (
              <p
                className={
                  quote.changePercent >= 0
                    ? "mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-300"
                    : "mt-2 flex items-center gap-1 text-xs font-semibold text-rose-300"
                }
              >
                {quote.changePercent >= 0 ? (
                  <ArrowUpRight className="size-3.5" />
                ) : (
                  <ArrowDownRight className="size-3.5" />
                )}
                {formatPercent(quote.changePercent)}
              </p>
            ) : null}
          </div>
          <div className="rounded-2xl border border-white/6 bg-white/4 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Trend
            </p>
            <p className="mt-2 font-display text-xl font-semibold text-slate-100">
              {indicatorSummary.trend}
            </p>
            <p className="mt-2 text-xs text-muted">RSI {indicatorSummary.rsi14?.toFixed(1) ?? "--"}</p>
          </div>
          <div className="rounded-2xl border border-white/6 bg-white/4 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              Stream status
            </p>
            <p className="mt-2 flex items-center gap-2 font-display text-xl font-semibold text-slate-100">
              <Radio className="size-4 text-emerald-300" />
              Live
            </p>
            <p className="mt-2 text-xs text-muted">{instrument.exchange}</p>
          </div>
        </div>
      </div>

      {candlesQuery.isLoading ? (
        <Skeleton className="h-[520px] rounded-[1.6rem]" />
      ) : (
        <TradingChart candles={candles} indicators={indicators} />
      )}
    </Panel>
  );
}
