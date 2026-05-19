"use client";

import { useMemo } from "react";

import { getInstrumentById } from "@/services/market/lookup";
import { useUiStore } from "@/store/ui-store";

export function useSelectedInstrument() {
  const selectedInstrumentId = useUiStore((state) => state.selectedInstrumentId);

  return useMemo(
    () => getInstrumentById(selectedInstrumentId) ?? getInstrumentById("btc-usd"),
    [selectedInstrumentId],
  );
}
