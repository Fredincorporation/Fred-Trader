import { createSupabaseAdminClient } from "@/lib/supabase";
import { getNewsHeadlines } from "@/services/news/news-service";
import { persistNewsHeadlines } from "@/services/persistence/news";
import { getInstrumentById, getInstrumentBySymbol } from "@/services/market/lookup";

export async function runNewsIngest() {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    console.warn("Supabase admin client not configured. Aborting news ingest.");
    return;
  }

  const { data: watchlists } = await supabase.from("watchlists").select("id").limit(1000);
  if (!watchlists || watchlists.length === 0) {
    console.info("No watchlists found for news ingest.");
    return;
  }

  const { data: items } = await supabase.from("watchlist_items").select("instrument_id").limit(5000);
  if (!items || items.length === 0) {
    console.info("No watchlist items found for news ingest.");
    return;
  }

  const instrumentIds = Array.from(new Set(items.map((i: any) => i.instrument_id)));

  for (const instrumentId of instrumentIds) {
    const instrument = getInstrumentById(instrumentId) || getInstrumentBySymbol(instrumentId);
    if (!instrument) {
      console.warn("Instrument not found in registry for news ingest:", instrumentId);
      continue;
    }

    try {
      const headlines = await getNewsHeadlines(instrument);

      // Optionally fetch full article text for each headline (best-effort)
      const enriched = await Promise.all(
        headlines.map(async (h) => {
          try {
            if (h.url && h.url.startsWith("http")) {
              const res = await fetch(h.url, { next: { revalidate: 0 } });
              if (res.ok) {
                const text = await res.text();
                // store first 50KB to avoid huge payloads
                return { ...h, fullArticle: text.slice(0, 50 * 1024) };
              }
            }
          } catch {
            // ignore fetch errors
          }
          return h;
        }),
      );

      await persistNewsHeadlines(enriched);
    } catch (err) {
      console.error("Error ingesting news for", instrumentId, err instanceof Error ? err.message : err);
      continue;
    }
  }
}

if (require.main === module) {
  runNewsIngest()
    .then(() => {
      console.info("News ingest complete.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("News ingest failed:", err);
      process.exit(1);
    });
}
