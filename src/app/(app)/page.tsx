import { EmptyState } from "@/components/ui/empty-state";
import { ChartWorkspaceShell } from "@/features/terminal/components/chart-workspace-shell";
import { MarketOverviewGrid } from "@/features/terminal/components/market-overview-grid";
import { PageHero } from "@/features/terminal/components/page-hero";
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
      <EmptyState
        title="Backtesting-ready architecture is in place"
        description="Historical candles, AI analysis history, and alert persistence are wired for later expansion through the Supabase schema and the normalized market service contracts."
        icon={<Sparkles className="size-5" />}
        className="rounded-[2rem]"
      />
    </div>
  );
}
