"use client";

import { formatDistanceToNowStrict } from "date-fns";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { useAiHistory } from "@/hooks";
import type { AnalysisResult } from "@/types";

interface HistoryEntry extends AnalysisResult {
  symbol: string;
}

const signalTone = {
  BUY: "positive",
  SELL: "negative",
  WAIT: "neutral",
} as const;

export function AiInsightsHistory() {
  const historyQuery = useAiHistory();
  const history = (historyQuery.data ?? []) as HistoryEntry[];

  return (
    <Panel className="rounded-[2rem]">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <SectionHeading
          title="Analysis Timeline"
          description="Recent trade theses captured from the heuristic and OpenAI-backed analysis pipeline."
        />
        <Badge tone="info">{history.length} entries</Badge>
      </div>

      <div className="space-y-4">
        {history.map((item, index) => (
          <article
            key={`${item.symbol}-${item.generatedAt}-${index}`}
            className="rounded-[1.6rem] border border-white/6 bg-white/4 p-5"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge tone={signalTone[item.signal]}>{item.signal}</Badge>
                  <Badge tone="neutral">{item.symbol}</Badge>
                  <Badge tone="neutral">{item.risk} risk</Badge>
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-100">
                  {item.summary}
                </h3>
                <p className="text-sm text-muted">
                  {formatDistanceToNowStrict(new Date(item.generatedAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>

              <div className="rounded-2xl border border-white/8 bg-slate-950/35 px-4 py-3 text-right">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  Confidence
                </p>
                <p className="mt-2 font-display text-2xl font-semibold text-slate-100">
                  {item.confidence}%
                </p>
              </div>
            </div>

            <ul className="mt-5 grid gap-3 md:grid-cols-3">
              {item.reasoning.map((reason) => (
                <li
                  key={reason}
                  className="rounded-2xl border border-white/6 px-4 py-3 text-sm text-slate-100"
                >
                  {reason}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Panel>
  );
}
