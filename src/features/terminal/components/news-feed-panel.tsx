"use client";

import { Newspaper } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { useMarketNews, useSelectedInstrument } from "@/hooks";
import { useState } from "react";
import { NewsArticleModal } from "./news-article-modal";

const sentimentTone = {
  positive: "positive",
  neutral: "neutral",
  negative: "negative",
} as const;

export function NewsFeedPanel() {
  const instrument = useSelectedInstrument();
  const newsQuery = useMarketNews(instrument?.symbol ?? "BTC/USD");
  const headlines = newsQuery.data ?? [];
  const [selected, setSelected] = useState<any | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function openArticle(item: any) {
    // Try to fetch persisted article by id first
    try {
      const res = await fetch(`/api/news/articles?id=${encodeURIComponent(item.id)}`);
      if (res.ok) {
        const data = await res.json();
        const article = Array.isArray(data) ? data[0] : data;
        if (article && (article.full_article || article.url)) {
          setSelected(article);
          setModalOpen(true);
          return;
        }
      }
    } catch {
      // ignore
    }

    // Fallback: open external URL in new tab
    if (item.url) {
      window.open(item.url, "_blank", "noreferrer");
    }
  }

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
          <button
            key={item.id}
            onClick={() => openArticle(item)}
            className="w-full text-left block rounded-2xl border border-white/6 bg-white/4 px-4 py-4 transition hover:border-cyan-300/16 hover:bg-cyan-300/5"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone={sentimentTone[item.sentiment]}>{item.sentiment}</Badge>
              <Badge tone="neutral">{item.impact} impact</Badge>
            </div>
            <h3 className="font-display text-sm font-semibold text-slate-100">{item.title}</h3>
            <p className="mt-2 text-xs text-muted">{item.summary}</p>
            <div className="mt-3 flex items-center justify-between text-xs text-muted">
              <span>{item.source}</span>
              <span>{new Date(item.publishedAt).toLocaleTimeString()}</span>
            </div>
          </button>
        ))}

        {headlines.length === 0 && !newsQuery.isLoading ? (
          <p className="text-sm text-muted">
            No headlines available right now. The feed will fall back to the mock sentiment set when needed.
          </p>
        ) : null}
      </div>
      <NewsArticleModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={selected?.title}
        source={selected?.source}
        publishedAt={selected?.published_at ?? selected?.publishedAt}
        html={selected?.full_article ?? selected?.fullArticle ?? null}
        url={selected?.url}
      />
    </Panel>
  );
}
