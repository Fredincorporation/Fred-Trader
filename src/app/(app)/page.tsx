import { EmptyState } from "@/components/ui/empty-state";
import { ChartWorkspaceShell } from "@/features/terminal/components/chart-workspace-shell";
import { MarketOverviewGrid } from "@/features/terminal/components/market-overview-grid";
import { TradingSignalsPanel } from "@/features/terminal/components/trading-signals-panel";
import { PageHero } from "@/features/terminal/components/page-hero";
import { EconomicCalendarPanel } from "@/features/terminal/components/economic-calendar-panel";
import { MarketSessionTracker } from "@/features/terminal/components/market-session-tracker";
import { MarketHeatmapPanel } from "@/features/terminal/components/market-heatmap-panel";
import { MarketSentimentPanel } from "@/features/terminal/components/market-sentiment-panel";
import { AiAssistantPanel } from "@/features/terminal/components/ai-assistant-panel";
import { SupportResistancePanel } from "@/features/terminal/components/support-resistance-panel";
import { Sparkles } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHero
        eyebrow="Trading Dashboard"
        title="Cross-asset decision support for modern trading workflows"
        description="Track live and fallback market feeds, technical indicators, news tone, and AI-generated trade context from one normalized terminal."
        badge="Multi-asset"
      />
      <ChartWorkspaceShell
        title="Trading workspace"
        description="Charts, synchronized timeframes, indicator toggles, and live crypto streaming are connected through the unified market data service."
      />

      <MarketOverviewGrid />

      <div className="grid gap-4 xl:grid-cols-2">
        <MarketSessionTracker />
        <EconomicCalendarPanel />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <MarketHeatmapPanel />
        <MarketSentimentPanel />
      </div>

      <AiAssistantPanel />

      <div className="grid gap-4 xl:grid-cols-2">
        <TradingSignalsPanel />
        <SupportResistancePanel />
      </div>

      <EmptyState
        title="Backtesting-ready architecture is in place"
        description="Historical candles, AI analysis history, and alert persistence are wired for later expansion through the Supabase schema and the normalized market service contracts."
        icon={<Sparkles className="size-5" />}
        className="rounded-[2rem]"
      />
    </div>
  );
}
