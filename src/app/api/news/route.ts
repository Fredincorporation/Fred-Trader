import { NextResponse } from "next/server";

import { getInstrumentBySymbol } from "@/services/market/lookup";
import { getNewsHeadlines } from "@/services/news/news-service";
import { createSupabaseServerClient } from "@/lib/supabase";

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
    // Try to return persisted articles first
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("news_articles")
        .select("*")
        .eq("symbol", instrument.id)
        .order("published_at", { ascending: false })
        .limit(8);

      if (data && data.length > 0) {
        return NextResponse.json(data);
      }
    }

    const headlines = await getNewsHeadlines(instrument);
    return NextResponse.json(headlines);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load news" },
      { status: 500 },
    );
  }
}
