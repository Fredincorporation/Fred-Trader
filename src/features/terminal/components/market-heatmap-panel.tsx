"use client";

import { ArrowUpRight, ArrowDownRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";

const currencies = [
  { code: "USD", strength: 78 },
  { code: "EUR", strength: 63 },
  { code: "GBP", strength: 57 },
  { code: "JPY", strength: 46 },
  { code: "AUD", strength: 51 },
  { code: "CHF", strength: 42 },
];

const assets = [
  { label: "S&P 500", delta: 1.2, tone: "positive" },
  { label: "Gold", delta: -0.4, tone: "negative" },
  { label: "Bitcoin", delta: 3.8, tone: "positive" },
  { label: "WTI Crude", delta: -1.1, tone: "negative" },
];

export function MarketHeatmapPanel() {
  const riskOn = currencies.reduce((sum, item) => sum + item.strength, 0) / currencies.length > 55;

  return (
    <Panel className="rounded-[1.8rem]">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeading
          title="Market Heatmap"
          description="Cross-asset strength, risk regime, and performance snapshot for fast decision-making."
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <div className="rounded-2xl border border-white/6 bg-white/4 p-4">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Currency strength</p>
            <Badge tone={riskOn ? "positive" : "negative"}>{riskOn ? "Risk-On" : "Risk-Off"}</Badge>
          </div>
          <div className="space-y-3">
            {currencies.map((item) => (
              <div key={item.code} className="flex items-center justify-between gap-4 text-sm">
                <span>{item.code}</span>
                <div className="h-2.5 flex-1 rounded-full bg-white/10">
                  <div className="h-2.5 rounded-full bg-cyan-300" style={{ width: `${item.strength}%` }} />
                </div>
                <span>{item.strength}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/6 bg-white/4 p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Cross-asset performance</p>
          <div className="mt-4 space-y-3">
            {assets.map((asset) => (
              <div key={asset.label} className="flex items-center justify-between gap-3 text-sm">
                <span>{asset.label}</span>
                <div className="flex items-center gap-2">
                  {asset.tone === "positive" ? (
                    <ArrowUpRight className="size-4 text-emerald-300" />
                  ) : (
                    <ArrowDownRight className="size-4 text-rose-300" />
                  )}
                  <span className={asset.tone === "positive" ? "text-emerald-300" : "text-rose-300"}>
                    {asset.delta > 0 ? "+" : ""}{asset.delta}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}
