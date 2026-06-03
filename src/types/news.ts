import type { AssetClass } from "@/types/market";

export interface NewsHeadline {
  id: string;
  title: string;
  source: string;
  url: string;
  publishedAt: string;
  assetClasses: AssetClass[];
  sentiment: "positive" | "neutral" | "negative";
  impact: "high" | "medium" | "low";
  summary: string;
  symbol?: string | null;
  fullArticle?: string | null;
}
