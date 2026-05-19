 "use client";

import { ArrowRight, ShieldAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { useAiAnalysis, useSelectedInstrument } from "@/hooks";
import { useUiStore } from "@/store/ui-store";

export function TradingSignalPanel() {
  const instrument = useSelectedInstrument();
  const timeframe = useUiStore((state) => state.activeTimeframe);
  const analysisQuery = useAiAnalysis(instrument?.symbol ?? "BTC/USD", timeframe);
  const analysis = analysisQuery.data;

  return (
    <Panel className="rounded-[1.8rem]">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeading
          title="Signal Card"
          description="Trade framing ready for AI and backtesting layers."
        />
        <Badge tone={analysis?.signal === "SELL" ? "negative" : analysis?.signal === "BUY" ? "positive" : "neutral"}>
          {analysis?.signal ?? "WAIT"}
        </Badge>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-white/6 bg-white/4 px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            Horizon
          </p>
          <p className="mt-2 font-display text-lg font-semibold text-slate-100">
            {timeframe} execution view
          </p>
        </div>

        <div className="grid gap-3">
          {analysis?.reasoning.slice(0, 3).map((reason) => (
            <div key={reason} className="rounded-2xl border border-white/6 px-3 py-3">
              <p className="text-sm font-semibold text-slate-100">{reason}</p>
            </div>
          )) ?? (
            <div className="rounded-2xl border border-white/6 px-3 py-3 text-sm text-muted">
              Live signal reasoning will appear here once analysis is available.
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-amber-300/12 bg-amber-300/6 px-4 py-3 text-sm text-slate-100">
          <ShieldAlert className="size-4 text-amber-300" />
          Signals are analytical guidance only. Execution, alerting, and broker-side actions stay outside this phase.
          <ArrowRight className="ml-auto hidden size-4 text-amber-300 sm:block" />
        </div>
      </div>
    </Panel>
  );
}
