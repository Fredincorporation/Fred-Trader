"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { AssetClass, ChartLayout, MarketIndicatorState, Timeframe } from "@/types";
import { defaultChartSymbols, defaultIndicatorState } from "@/utils/constants";

interface UiState {
  isSidebarOpen: boolean;
  activeTimeframe: Timeframe;
  chartLayout: ChartLayout;
  selectedInstrumentId: string;
  assetClassFilter: AssetClass | "all";
  watchlistIds: string[];
  chartInstrumentIds: string[];
  indicators: MarketIndicatorState;
  providerPreference: "auto" | "mock" | "live";
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
  setActiveTimeframe: (value: Timeframe) => void;
  setChartLayout: (value: ChartLayout) => void;
  setSelectedInstrumentId: (value: string) => void;
  setAssetClassFilter: (value: AssetClass | "all") => void;
  setChartInstrumentIds: (value: string[]) => void;
  toggleWatchlistItem: (value: string) => void;
  toggleIndicator: (key: keyof MarketIndicatorState) => void;
  setProviderPreference: (value: "auto" | "mock" | "live") => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      isSidebarOpen: false,
      activeTimeframe: "1h",
      chartLayout: "single",
      selectedInstrumentId: "btc-usd",
      assetClassFilter: "all",
      watchlistIds: ["btc-usd", "eur-usd", "xau-usd", "nas100"],
      chartInstrumentIds: [...defaultChartSymbols],
      indicators: { ...defaultIndicatorState },
      providerPreference: "auto",
      openSidebar: () => set({ isSidebarOpen: true }),
      closeSidebar: () => set({ isSidebarOpen: false }),
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setActiveTimeframe: (value) => set({ activeTimeframe: value }),
      setChartLayout: (value) => set({ chartLayout: value }),
      setSelectedInstrumentId: (value) => set({ selectedInstrumentId: value }),
      setAssetClassFilter: (value) => set({ assetClassFilter: value }),
      setChartInstrumentIds: (value) => set({ chartInstrumentIds: value }),
      toggleWatchlistItem: (value) =>
        set((state) => ({
          watchlistIds: state.watchlistIds.includes(value)
            ? state.watchlistIds.filter((item) => item !== value)
            : [...state.watchlistIds, value],
        })),
      toggleIndicator: (key) =>
        set((state) => ({
          indicators: {
            ...state.indicators,
            [key]: !state.indicators[key],
          },
        })),
      setProviderPreference: (value) => set({ providerPreference: value }),
    }),
    {
      name: "flowbitx-ui-store",
      partialize: (state) => ({
        activeTimeframe: state.activeTimeframe,
        chartLayout: state.chartLayout,
        selectedInstrumentId: state.selectedInstrumentId,
        assetClassFilter: state.assetClassFilter,
        watchlistIds: state.watchlistIds,
        chartInstrumentIds: state.chartInstrumentIds,
        indicators: state.indicators,
        providerPreference: state.providerPreference,
      }),
    },
  ),
);
