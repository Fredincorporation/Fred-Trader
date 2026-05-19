"use client";

import { useQuery } from "@tanstack/react-query";

import { fetchJson } from "@/api";
import type { Instrument } from "@/types";

export function useInstruments() {
  return useQuery({
    queryKey: ["instruments"],
    queryFn: () => fetchJson<Instrument[]>("/api/market/instruments"),
    staleTime: 60 * 60 * 1000,
  });
}
