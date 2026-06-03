"use client";

import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { Badge } from "@/components/ui/badge";

const metrics = [
  { label: "Dollar Bias", value: "Bullish", tone: "positive" },
  { label: "Gold Bias", value: "Bearish", tone: "negative" },
  { label: "Equity Sentiment", value: "Neutral", tone: "neutral" },
  { label: "Crypto Sentiment", value: "Bullish", tone: "positive" },
  { label: "Volatility Regime", value: "Medium", tone: "neutral" },
  { label: "Market Risk", value: "Moderate", tone: "info" },
];

export function MarketSentimentPanel() {
  return (
    <Panel className="rounded-[1.8rem]">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeading
          title="Market Sentiment Engine"
          description="High-level bias and regime signals across currencies, metals, equities, and crypto."
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-2xl border border-white/6 bg-white/4 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-muted">{metric.label}</p>
              <Badge tone={metric.tone as any}>{metric.value}</Badge>
            </div>
            <p className="mt-4 text-xs text-slate-200">
              Analytical insight only — this sentiment view is designed to support your own risk framework.
            </p>
          </div>
        ))}
      </div>
    </Panel>
  );
}
