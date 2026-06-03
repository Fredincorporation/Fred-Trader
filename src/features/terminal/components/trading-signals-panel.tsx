"use client";

import { useState } from "react";
import { useAiHistory } from "@/hooks";

import { Panel } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";

export function TradingSignalsPanel() {
  const { data, error, isLoading, refetch } = useAiHistory();
  const [expanded, setExpanded] = useState<string | null>(null);

  if (isLoading) return <div className="p-4">Loading signals...</div>;
  if (error) return <div className="p-4 text-red-500">Error loading signals</div>;

  return (
    <Panel className="rounded-[1.8rem]">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">Watchlist AI Signals</h3>
          <p className="text-sm text-muted">Daily trade signal generation with entry, TP/SL, confidence, risk level and rationale.</p>
        </div>
        <button
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-cyan-200 transition hover:border-cyan-300/40 hover:bg-cyan-300/10"
          onClick={() => refetch()}
        >
          Refresh
        </button>
      </div>

      <div className="space-y-4">
        {data && data.length > 0 ? (
          data.map((entry) => (
            <article key={`${entry.symbol}-${entry.generatedAt}`} className="rounded-2xl border border-white/10 bg-white/4 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-base font-semibold text-slate-100">{entry.symbol}</p>
                  <p className="text-sm text-muted">{entry.strategy ?? "AI signal model"}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={entry.signal === "BUY" ? "positive" : entry.signal === "SELL" ? "negative" : "neutral"}>
                    {entry.signal}
                  </Badge>
                  <Badge tone="info">{entry.risk ?? "Medium"} risk</Badge>
                  <Badge tone="neutral">{entry.timeframe ?? "1h"}</Badge>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-muted uppercase tracking-[0.18em]">Entry</p>
                  <p className="mt-2 text-xl font-semibold text-slate-100">{entry.entryPrice ?? "—"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-muted uppercase tracking-[0.18em]">Stop Loss</p>
                  <p className="mt-2 text-xl font-semibold text-slate-100">{entry.slPrice ?? "—"}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs text-muted uppercase tracking-[0.18em]">Confidence</p>
                  <p className="mt-2 text-xl font-semibold text-slate-100">{entry.confidence ?? 0}%</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {entry.tpLevels?.map((tp, index) => (
                  <div key={index} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs text-muted uppercase tracking-[0.18em]">Take Profit {index + 1}</p>
                    <p className="mt-2 text-xl font-semibold text-slate-100">{tp}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                <p className="font-medium text-slate-100">Reasoning</p>
                <p className="mt-2">{entry.summary}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 text-xs text-muted">
                <span>Generated: {new Date(entry.generatedAt).toLocaleString()}</span>
                <span>Analytical insight only — not financial advice.</span>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/4 p-4 text-sm text-muted">No watchlist signals available yet.</div>
        )}
      </div>
    </Panel>
  );
}
