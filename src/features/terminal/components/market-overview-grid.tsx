"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { Panel } from "@/components/ui/panel";
import { useAiAnalysis, useMarketNews, useMarketQuote, useSelectedInstrument } from "@/hooks";
import { useUiStore } from "@/store/ui-store";
import { cn } from "@/utils/cn";
import { formatCompactNumber, formatPercent, formatPrice } from "@/utils/formatters";

const toneIcon = {
  positive: ArrowUpRight,
  negative: ArrowDownRight,
  neutral: Minus,
} as const;

export function MarketOverviewGrid() {
  const instrument = useSelectedInstrument();
  const timeframe = useUiStore((state) => state.activeTimeframe);
  const quoteQuery = useMarketQuote(instrument?.symbol ?? "BTC/USD");
  const newsQuery = useMarketNews(instrument?.symbol ?? "BTC/USD");
  const analysisQuery = useAiAnalysis(instrument?.symbol ?? "BTC/USD", timeframe);
  const quote = quoteQuery.data;
  const analysis = analysisQuery.data;
  const news = newsQuery.data ?? [];

  const stats = [
    {
      label: "Last price",
      value:
        quote && instrument
          ? formatPrice(quote.price, instrument.precision.price)
          : "--",
      delta: quote ? formatPercent(quote.changePercent) : "Loading",
      tone:
        quote && quote.changePercent > 0
          ? ("positive" as const)
          : quote && quote.changePercent < 0
            ? ("negative" as const)
            : ("neutral" as const),
    },
    {
      label: "AI confidence",
      value: analysis ? `${analysis.confidence}%` : "--",
      delta: analysis?.signal ?? "WAIT",
      tone:
        analysis?.signal === "BUY"
          ? ("positive" as const)
          : analysis?.signal === "SELL"
            ? ("negative" as const)
            : ("neutral" as const),
    },
    {
      label: "24h volume",
      value: quote?.volume24h ? formatCompactNumber(quote.volume24h) : "--",
      delta: instrument?.exchange ?? "Unified",
      tone: "neutral" as const,
    },
    {
      label: "Headline flow",
      value: `${news.length} items`,
      delta: news[0]?.sentiment ?? "neutral",
      tone:
        news[0]?.sentiment === "positive"
          ? ("positive" as const)
          : news[0]?.sentiment === "negative"
            ? ("negative" as const)
            : ("neutral" as const),
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = toneIcon[stat.tone];

        return (
          <Panel key={stat.label} className="rounded-[1.8rem]">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              {stat.label}
            </p>
            <div className="mt-6 flex items-end justify-between gap-4">
              <div>
                <p className="font-display text-2xl font-semibold text-slate-100">
                  {stat.value}
                </p>
                <p
                  className={cn(
                    "mt-2 text-sm font-semibold capitalize",
                    stat.tone === "positive" && "text-emerald-300",
                    stat.tone === "negative" && "text-rose-300",
                    stat.tone === "neutral" && "text-cyan-300",
                  )}
                >
                  {stat.delta}
                </p>
              </div>
              <div
                className={cn(
                  "rounded-2xl p-3",
                  stat.tone === "positive" && "bg-emerald-400/12 text-emerald-300",
                  stat.tone === "negative" && "bg-rose-400/12 text-rose-300",
                  stat.tone === "neutral" && "bg-cyan-400/12 text-cyan-300",
                )}
              >
                <Icon className="size-5" />
              </div>
            </div>
          </Panel>
        );
      })}
    </div>
  );
}
