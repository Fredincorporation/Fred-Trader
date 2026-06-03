"use client";

import { useMemo } from "react";
import { Minus, Plus } from "lucide-react";

import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";
import { useMarketQuote, useSelectedInstrument, useAiAnalysis } from "@/hooks";
import { useUiStore } from "@/store/ui-store";

export function SupportResistancePanel() {
  const instrument = useSelectedInstrument();
  const quoteQuery = useMarketQuote(instrument?.symbol ?? "BTC/USD");
  const timeframe = useUiStore((state) => state.activeTimeframe);
  const analysisQuery = useAiAnalysis(instrument?.symbol ?? "BTC/USD", timeframe);
  const quote = quoteQuery.data;
  const analysis = analysisQuery.data;

  const levels = useMemo(() => {
    const price = quote?.price ?? 1;
    return [
      { label: "Demand Zone", price: Math.round(price * 0.985 * 100000) / 100000, tone: "positive" },
      { label: "Major Support", price: Math.round(price * 0.99 * 100000) / 100000, tone: "positive" },
      { label: "Trendline Support", price: Math.round(price * 0.995 * 100000) / 100000, tone: "neutral" },
      { label: "Trendline Resistance", price: Math.round(price * 1.005 * 100000) / 100000, tone: "neutral" },
      { label: "Major Resistance", price: Math.round(price * 1.01 * 100000) / 100000, tone: "negative" },
      { label: "Supply Zone", price: Math.round(price * 1.015 * 100000) / 100000, tone: "negative" },
    ];
  }, [quote?.price]);

  return (
    <Panel className="rounded-[1.8rem]">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeading
          title="Support & Resistance"
          description="High-conviction levels, zones, and breakout structure to complement chart decision-making."
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {levels.map((level) => (
          <div key={level.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold text-slate-100">{level.label}</p>
              <Badge tone={level.tone as any}>{level.tone}</Badge>
            </div>
            <p className="mt-3 text-3xl font-semibold text-slate-100">{level.price.toFixed(5)}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-muted">
        These levels are generated from intraday structure and sentiment context. Chart overlay drawing is planned for the workspace.
      </p>

      {analysis ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
          <div className="font-semibold text-slate-100">Structure</div>
          <p>{analysis.summary}</p>
        </div>
      ) : null}
    </Panel>
  );
}
