"use client";

import { Newspaper } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { useMarketNews, useSelectedInstrument } from "@/hooks";

const sentimentTone = {
  positive: "positive",
  neutral: "neutral",
  negative: "negative",
} as const;

export function NewsFeedPanel() {
  const instrument = useSelectedInstrument();
  const newsQuery = useMarketNews(instrument?.symbol ?? "BTC/USD");
  const headlines = newsQuery.data ?? [];

  return (
    <Panel className="rounded-[1.8rem]">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeading
          title="News Feed"
          description="Macro, crypto, and cross-asset headlines normalized into sentiment categories."
        />
        <div className="rounded-2xl bg-white/6 p-3 text-slate-200">
          <Newspaper className="size-4" />
        </div>
      </div>

      <div className="space-y-3">
        {headlines.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="block rounded-2xl border border-white/6 bg-white/4 px-4 py-4 transition hover:border-cyan-300/16 hover:bg-cyan-300/5"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone={sentimentTone[item.sentiment]}>{item.sentiment}</Badge>
              <Badge tone="neutral">{item.impact} impact</Badge>
            </div>
            <h3 className="font-display text-sm font-semibold text-slate-100">
              {item.title}
            </h3>
            <p className="mt-2 text-xs text-muted">{item.summary}</p>
            <div className="mt-3 flex items-center justify-between text-xs text-muted">
              <span>{item.source}</span>
              <span>{new Date(item.publishedAt).toLocaleTimeString()}</span>
            </div>
          </a>
        ))}

        {headlines.length === 0 && !newsQuery.isLoading ? (
          <p className="text-sm text-muted">
            No headlines available right now. The feed will fall back to the mock sentiment set when needed.
          </p>
        ) : null}
      </div>
    </Panel>
  );
}
