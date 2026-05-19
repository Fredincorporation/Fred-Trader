import { NextResponse } from "next/server";

import { getInstrumentBySymbol } from "@/services/market/lookup";
import { getNewsHeadlines } from "@/services/news/news-service";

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
    const headlines = await getNewsHeadlines(instrument);
    return NextResponse.json(headlines);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load news" },
      { status: 500 },
    );
  }
}
