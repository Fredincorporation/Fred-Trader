import { NextResponse } from "next/server";

import { getInstrumentBySymbol } from "@/services/market/lookup";
import { marketDataService } from "@/services/market/market-data-service";
import { persistHistoricalCandles } from "@/services/persistence";
import type { Timeframe } from "@/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");
  const timeframe = (searchParams.get("timeframe") ?? "1h") as Timeframe;
  const limit = Number(searchParams.get("limit") ?? 250);

  if (!symbol) {
    return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  }

  const instrument = getInstrumentBySymbol(symbol);

  if (!instrument) {
    return NextResponse.json({ error: "Instrument not found" }, { status: 404 });
  }

  try {
    const candles = await marketDataService.getCandles(instrument, timeframe, limit);
    await persistHistoricalCandles(candles).catch(() => undefined);
    return NextResponse.json(candles);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load candles" },
      { status: 500 },
    );
  }
}
