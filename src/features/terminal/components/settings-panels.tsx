"use client";

import { Bell, Gauge, Shield, Sparkles } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import { fetchJson } from "@/api";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { GlassButton } from "@/components/ui/glass-button";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { useSelectedInstrument } from "@/hooks";
import { useUiStore } from "@/store/ui-store";

export function SettingsPanels() {
  const selectedInstrument = useSelectedInstrument();
  const activeTimeframe = useUiStore((state) => state.activeTimeframe);
  const chartLayout = useUiStore((state) => state.chartLayout);
  const providerPreference = useUiStore((state) => state.providerPreference);
  const setProviderPreference = useUiStore((state) => state.setProviderPreference);
  const watchlistIds = useUiStore((state) => state.watchlistIds);
  const { resolvedTheme } = useTheme();

  async function syncPreferences() {
    try {
      await fetchJson("/api/preferences", {
        method: "POST",
        body: JSON.stringify({
          defaultSymbol: selectedInstrument?.symbol ?? "BTC/USD",
          defaultTimeframe: activeTimeframe,
          defaultLayout: chartLayout,
          providerMode: providerPreference,
          theme: resolvedTheme ?? "dark",
        }),
      });
      toast.success("Cloud preferences synced.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to sync preferences.");
    }
  }

  async function syncWatchlist() {
    try {
      await fetchJson("/api/watchlist", {
        method: "POST",
        body: JSON.stringify({
          instrumentIds: watchlistIds,
        }),
      });
      toast.success("Watchlist synced to Supabase.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to sync watchlist.");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Panel className="rounded-[2rem]">
        <SectionHeading
          title="Terminal Preferences"
          description="Control default layout, provider mode, and cloud sync behavior for the trading workspace."
        />

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-[1.6rem] border border-white/6 bg-white/4 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-2xl bg-cyan-300/12 p-3 text-cyan-300">
                <Gauge className="size-4" />
              </div>
              <div>
                <p className="font-display text-base font-semibold text-slate-100">
                  Layout Defaults
                </p>
                <p className="text-sm text-muted">{chartLayout} chart workspace</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="info">{activeTimeframe}</Badge>
              <Badge tone="neutral">{selectedInstrument?.symbol}</Badge>
            </div>
          </div>

          <div className="rounded-[1.6rem] border border-white/6 bg-white/4 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-2xl bg-emerald-300/12 p-3 text-emerald-300">
                <Sparkles className="size-4" />
              </div>
              <div>
                <p className="font-display text-base font-semibold text-slate-100">
                  Provider Mode
                </p>
                <p className="text-sm text-muted">Choose how the terminal prioritizes feeds</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {(["auto", "live", "mock"] as const).map((mode) => (
                <GlassButton
                  key={mode}
                  variant={providerPreference === mode ? "primary" : "ghost"}
                  className="h-10 px-3 text-xs uppercase"
                  onClick={() => setProviderPreference(mode)}
                >
                  {mode}
                </GlassButton>
              ))}
            </div>
          </div>

          <div className="rounded-[1.6rem] border border-white/6 bg-white/4 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-2xl bg-amber-300/12 p-3 text-amber-300">
                <Bell className="size-4" />
              </div>
              <div>
                <p className="font-display text-base font-semibold text-slate-100">
                  Watchlist Sync
                </p>
                <p className="text-sm text-muted">Push local favorites into your cloud profile</p>
              </div>
            </div>
            <GlassButton variant="secondary" onClick={() => void syncWatchlist()}>
              Sync watchlist
            </GlassButton>
          </div>

          <div className="rounded-[1.6rem] border border-white/6 bg-white/4 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-2xl bg-rose-300/12 p-3 text-rose-300">
                <Shield className="size-4" />
              </div>
              <div>
                <p className="font-display text-base font-semibold text-slate-100">
                  Preference Sync
                </p>
                <p className="text-sm text-muted">Save layout, timeframe, symbol, and theme defaults</p>
              </div>
            </div>
            <GlassButton variant="ghost" onClick={() => void syncPreferences()}>
              Sync preferences
            </GlassButton>
          </div>
        </div>
      </Panel>

      <EmptyState
        title="Supabase is optional but fully wired"
        description="Without environment variables, the terminal stays fully functional with local persistence and typed mock fallbacks. Once configured, auth, watchlists, preferences, candles, and AI history can sync to the database layer."
        icon={<Shield className="size-5" />}
        className="self-start rounded-[2rem]"
      />
    </div>
  );
}
