import { NextResponse } from "next/server";

import { getInstrumentBySymbol } from "@/services/market/lookup";
import { marketDataService } from "@/services/market/market-data-service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");

  if (!symbol) {
    return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  }

  const instrument = getInstrumentBySymbol(symbol);

  if (!instrument) {
    return NextResponse.json({ error: "Instrument not found" }, { status: 404 });
  }

  try {
    const quote = await marketDataService.getQuote(instrument);
    return NextResponse.json(quote);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load quote" },
      { status: 500 },
    );
  }
}
