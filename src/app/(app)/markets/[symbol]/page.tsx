import { notFound } from "next/navigation";

import { EmptyState } from "@/components/ui/empty-state";
import { ChartWorkspaceShell } from "@/features/terminal/components/chart-workspace-shell";
import { MarketOverviewGrid } from "@/features/terminal/components/market-overview-grid";
import { MarketRouteSync } from "@/features/terminal/components/market-route-sync";
import { PageHero } from "@/features/terminal/components/page-hero";
import { getInstrumentBySlug } from "@/utils/instruments";
import { CandlestickChart } from "lucide-react";

interface MarketDetailsPageProps {
  params: Promise<{ symbol: string }>;
}

export default async function MarketDetailsPage({
  params,
}: MarketDetailsPageProps) {
  const { symbol } = await params;
  const instrument = getInstrumentBySlug(symbol);

  if (!instrument) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <MarketRouteSync symbol={instrument.id} />
      <PageHero
        eyebrow={`${instrument.assetClass} market`}
        title={`${instrument.symbol} detailed workspace`}
        description={`This route is fully wired for ${instrument.name} and renders normalized candles, live quotes, indicator overlays, news tone, and AI trade context through the unified terminal stack.`}
        badge={instrument.exchange}
      />
      <ChartWorkspaceShell
        title={`${instrument.symbol} chart surface`}
        description="Provider adapters normalize this symbol before it reaches the chart layer, keeping the UI independent from Binance, OANDA, Twelve Data, Finnhub, Polygon, or Alpha Vantage response shapes."
      />
      <MarketOverviewGrid />
      <EmptyState
        title="Provider adapters remain isolated behind contracts"
        description="This market route only consumes normalized instrument, candle, quote, news, and AI types, so data-source swaps do not require frontend refactors."
        icon={<CandlestickChart className="size-5" />}
        className="rounded-[2rem]"
      />
    </div>
  );
}
