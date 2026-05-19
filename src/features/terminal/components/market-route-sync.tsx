"use client";

import { useEffect } from "react";

import { useUiStore } from "@/store/ui-store";

export function MarketRouteSync({ symbol }: { symbol: string }) {
  const setSelectedInstrumentId = useUiStore((state) => state.setSelectedInstrumentId);

  useEffect(() => {
    setSelectedInstrumentId(symbol);
  }, [setSelectedInstrumentId, symbol]);

  return null;
}
