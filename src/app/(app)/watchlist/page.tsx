import { PageHero } from "@/features/terminal/components/page-hero";
import { WatchlistTable } from "@/features/terminal/components/watchlist-table";

export default function WatchlistPage() {
  return (
    <div className="space-y-6">
      <PageHero
        eyebrow="Watchlist"
        title="Monitor saved symbols across asset classes"
        description="Local watchlists already drive the dashboard and chart workspace, and the same UI can sync into Supabase-backed persistence when credentials are configured."
        badge="Synced layout"
      />
      <WatchlistTable />
    </div>
  );
}
