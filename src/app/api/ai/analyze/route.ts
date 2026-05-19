import { NextResponse } from "next/server";

import { generateAnalysis } from "@/ai-engine";
import { getInstrumentBySymbol } from "@/services/market/lookup";
import { marketDataService } from "@/services/market/market-data-service";
import { persistAnalysisResult } from "@/services/persistence";
import type { Timeframe } from "@/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");
  const timeframe = (searchParams.get("timeframe") ?? "1h") as Timeframe;

  if (!symbol) {
    return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  }

  const instrument = getInstrumentBySymbol(symbol);

  if (!instrument) {
    return NextResponse.json({ error: "Instrument not found" }, { status: 404 });
  }

  try {
    const [candles, quote] = await Promise.all([
      marketDataService.getCandles(instrument, timeframe, 250),
      marketDataService.getQuote(instrument),
    ]);
    const analysis = await generateAnalysis(instrument, candles, quote);
    await persistAnalysisResult(analysis, instrument.symbol).catch(() => undefined);

    return NextResponse.json(analysis);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate analysis" },
      { status: 500 },
    );
  }
}
