import { AiInsightPanel } from "@/features/terminal/components/ai-insight-panel";
import { NewsFeedPanel } from "@/features/terminal/components/news-feed-panel";
import { TradingSignalPanel } from "@/features/terminal/components/trading-signal-panel";
import { WatchlistPanel } from "@/features/terminal/components/watchlist-panel";

export function RightRail() {
  return (
    <aside className="flex flex-col gap-6">
      <WatchlistPanel />
      <AiInsightPanel />
      <TradingSignalPanel />
      <NewsFeedPanel />
    </aside>
  );
}
