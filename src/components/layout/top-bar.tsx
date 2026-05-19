"use client";

import { LayoutGrid, Menu, Radio } from "lucide-react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { GlassButton } from "@/components/ui/glass-button";
import { SearchShell } from "@/components/ui/search-shell";
import { SelectShell } from "@/components/ui/select-shell";
import { useUiStore } from "@/store/ui-store";
import { chartLayoutOptions, providerLabels, timeframeOptions } from "@/utils/constants";

export function TopBar() {
  const activeTimeframe = useUiStore((state) => state.activeTimeframe);
  const chartLayout = useUiStore((state) => state.chartLayout);
  const providerPreference = useUiStore((state) => state.providerPreference);
  const openSidebar = useUiStore((state) => state.openSidebar);
  const setActiveTimeframe = useUiStore((state) => state.setActiveTimeframe);
  const setChartLayout = useUiStore((state) => state.setChartLayout);

  return (
    <header className="sticky top-0 z-10 mb-6 border-b border-white/6 bg-slate-950/35 px-4 py-4 backdrop-blur-2xl lg:px-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <GlassButton
            className="w-11 rounded-full px-0 lg:hidden"
            aria-label="Open navigation"
            onClick={openSidebar}
          >
            <Menu className="size-4" />
          </GlassButton>
          <SearchShell />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="info" className="h-11 rounded-full px-4">
            <Radio className="mr-1 size-3.5" />
            {providerPreference === "live"
              ? "Live feeds"
              : providerPreference === "mock"
                ? "Mock feeds"
                : providerLabels.binance} ready
          </Badge>
          <SelectShell
            label="Time"
            value={activeTimeframe}
            options={timeframeOptions}
            onChange={setActiveTimeframe}
          />
          <SelectShell
            label="Layout"
            value={chartLayout}
            options={chartLayoutOptions}
            onChange={setChartLayout}
          />
          <GlassButton className="gap-2">
            <LayoutGrid className="size-4" />
            Workspace
          </GlassButton>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
