"use client";

import { BrainCircuit } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { useAiAnalysis, useSelectedInstrument } from "@/hooks";
import { useUiStore } from "@/store/ui-store";

export function AiInsightPanel() {
  const instrument = useSelectedInstrument();
  const timeframe = useUiStore((state) => state.activeTimeframe);
  const analysisQuery = useAiAnalysis(instrument?.symbol ?? "BTC/USD", timeframe);
  const analysis = analysisQuery.data;

  return (
    <Panel elevated className="rounded-[1.8rem]">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeading
          title="AI Analysis"
          description="Asset-aware signal generation using indicators, volatility, and sentiment."
        />
        <div className="rounded-2xl bg-cyan-300/12 p-3 text-cyan-300">
          <BrainCircuit className="size-4" />
        </div>
      </div>

      {analysis ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge tone="info">{analysis.signal}</Badge>
            <Badge tone="neutral">{analysis.bias}</Badge>
            <Badge tone="neutral">{analysis.risk} risk</Badge>
          </div>

          <p className="text-sm leading-7 text-slate-100">{analysis.summary}</p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/6 bg-white/4 px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Confidence
              </p>
              <p className="mt-3 font-display text-3xl font-semibold text-slate-100">
                {analysis.confidence}%
              </p>
            </div>
            <div className="rounded-2xl border border-white/6 bg-white/4 px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Timeframe
              </p>
              <p className="mt-3 text-sm text-slate-100">{analysis.timeframe}</p>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted">
          {analysisQuery.isLoading
            ? "Generating analysis..."
            : "Analysis unavailable. The heuristic engine will fall back when provider keys are missing."}
        </p>
      )}
    </Panel>
  );
}
