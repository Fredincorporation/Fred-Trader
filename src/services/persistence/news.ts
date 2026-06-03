import type { NewsHeadline } from "@/types";
import { createSupabaseAdminClient } from "@/lib/supabase";

export async function persistNewsHeadlines(headlines: NewsHeadline[]) {
  const supabase = createSupabaseAdminClient();
  if (!supabase || headlines.length === 0) return;

  for (const h of headlines) {
    try {
      // Avoid duplicates by URL
      const { data: exists } = await supabase
        .from("news_articles")
        .select("id")
        .eq("url", h.url)
        .limit(1)
        .maybeSingle();

      if (exists) {
        continue;
      }

      await supabase.from("news_articles").insert({
        symbol: h.symbol ?? null,
        title: h.title,
        source: h.source,
        url: h.url,
        published_at: h.publishedAt ? new Date(h.publishedAt).toISOString() : null,
        summary: h.summary ?? null,
        full_article: h.fullArticle ?? null,
        sentiment: h.sentiment ?? null,
        impact: h.impact ?? null,
        tags: h.assetClasses ?? null,
      } as any);
    } catch (err) {
      console.error("persistNewsHeadlines error:", err instanceof Error ? err.message : err);
    }
  }
}
