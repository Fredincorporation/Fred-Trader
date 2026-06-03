import { createSupabaseAdminClient } from "@/lib/supabase";
import { marketDataService } from "@/services/market/market-data-service";
import { getInstrumentById, getInstrumentBySymbol } from "@/services/market/lookup";
import { generateAnalysis } from "@/ai-engine";
import { persistAnalysisResult } from "@/services/persistence/market-history";

export async function runDailyAnalysis() {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    console.warn("Supabase admin client not configured. Aborting daily analysis.");
    return;
  }

  // Get all user watchlist items (instrument ids)
  const { data: watchlists } = await supabase
    .from("watchlists")
    .select("id,user_id")
    .limit(1000);

  if (!watchlists || watchlists.length === 0) {
    console.info("No watchlists found. Nothing to analyze.");
    return;
  }

  // Collect unique instrument ids across watchlists
  const { data: items } = await supabase
    .from("watchlist_items")
    .select("watchlist_id,instrument_id")
    .limit(5000);

  if (!items || items.length === 0) {
    console.info("No watchlist items found. Nothing to analyze.");
    return;
  }

  const instrumentIds = Array.from(new Set(items.map((i: any) => i.instrument_id)));

  for (const instrumentId of instrumentIds) {
    // Resolve instrument from registry
    let instrument = getInstrumentById(instrumentId) || getInstrumentBySymbol(instrumentId);
    if (!instrument) {
      console.warn("Instrument not found in registry:", instrumentId);
      continue;
    }

    try {
      const [candles, quote] = await Promise.all([
        marketDataService.getCandles(instrument, "1h", 250),
        marketDataService.getQuote(instrument),
      ]);

      const analysis = await generateAnalysis(instrument, candles, quote);

      // Persist per-user: find watchlists that contain this instrument
      const related = items.filter((it: any) => it.instrument_id === instrumentId);
      const uniqueWatchlistIds = Array.from(new Set(related.map((r: any) => r.watchlist_id)));

      for (const wlId of uniqueWatchlistIds) {
        const wl = watchlists.find((w: any) => w.id === wlId);
        const userId = wl?.user_id ?? null;
        await persistAnalysisResult(analysis, instrument.symbol, userId as string | undefined).catch((e) => console.error(e));
      }
    } catch (err) {
      console.error("Error analyzing instrument", instrumentId, err instanceof Error ? err.message : err);
      continue;
    }
  }
}

// Allow running from Node (with ts-node or tsx)
if (require.main === module) {
  runDailyAnalysis()
    .then(() => {
      console.info("Daily analysis run complete.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Daily analysis failed:", err);
      process.exit(1);
    });
}
