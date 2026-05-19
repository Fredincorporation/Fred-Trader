import type { Instrument, NewsHeadline } from "@/types";

import { serverEnv } from "@/lib/env";
import { newsHeadlines as mockHeadlines } from "@/features/terminal/data/mock-terminal";

const positiveTerms = ["surge", "rise", "gain", "bullish", "optimism", "stabilize", "firm"];
const negativeTerms = ["drop", "fall", "bearish", "selloff", "trim", "fear", "weaken"];

function scoreHeadline(title: string) {
  const normalized = title.toLowerCase();
  const positiveScore = positiveTerms.filter((term) => normalized.includes(term)).length;
  const negativeScore = negativeTerms.filter((term) => normalized.includes(term)).length;
  const score = positiveScore - negativeScore;

  if (score > 0) {
    return { sentiment: "positive" as const, score };
  }

  if (score < 0) {
    return { sentiment: "negative" as const, score };
  }

  return { sentiment: "neutral" as const, score: 0 };
}

function inferImpact(title: string) {
  const normalized = title.toLowerCase();

  if (
    normalized.includes("fed") ||
    normalized.includes("inflation") ||
    normalized.includes("etf") ||
    normalized.includes("earnings")
  ) {
    return "high" as const;
  }

  if (normalized.includes("yield") || normalized.includes("futures")) {
    return "medium" as const;
  }

  return "low" as const;
}

function matchAssetClasses(title: string, instrument: Instrument) {
  const normalized = title.toLowerCase();
  const matches = new Set<Instrument["assetClass"]>([instrument.assetClass]);

  if (normalized.includes("bitcoin") || normalized.includes("crypto")) {
    matches.add("crypto");
  }

  if (normalized.includes("gold") || normalized.includes("silver")) {
    matches.add("metals");
  }

  if (normalized.includes("fx") || normalized.includes("dollar") || normalized.includes("euro")) {
    matches.add("forex");
  }

  if (normalized.includes("index") || normalized.includes("futures")) {
    matches.add("indices");
  }

  if (normalized.includes("oil") || normalized.includes("gas")) {
    matches.add("commodities");
  }

  if (normalized.includes("stock") || normalized.includes("earnings") || normalized.includes("megacap")) {
    matches.add("stocks");
  }

  return [...matches];
}

function buildMockNews(instrument: Instrument) {
  return mockHeadlines.filter((headline) => {
    return (
      headline.assetClasses.includes(instrument.assetClass) ||
      instrument.tags.some((tag) => headline.title.toLowerCase().includes(tag.toLowerCase()))
    );
  });
}

export async function getNewsHeadlines(instrument: Instrument): Promise<NewsHeadline[]> {
  if (!serverEnv.NEWS_API_KEY) {
    return buildMockNews(instrument);
  }

  const query = encodeURIComponent(
    [
      instrument.symbol,
      instrument.name,
      instrument.assetClass === "crypto" ? "bitcoin OR crypto OR blockchain" : "",
      instrument.assetClass === "forex" ? "forex OR dollar OR rates" : "",
      instrument.assetClass === "metals" ? "gold OR silver OR yields" : "",
      instrument.assetClass === "indices" ? "indices OR futures OR earnings" : "",
      instrument.assetClass === "commodities" ? "oil OR gas OR supply" : "",
      instrument.assetClass === "stocks" ? "stocks OR earnings OR AI" : "",
    ]
      .filter(Boolean)
      .join(" OR "),
  );
  const response = await fetch(
    `https://newsapi.org/v2/everything?q=${query}&language=en&pageSize=8&sortBy=publishedAt`,
    {
      headers: {
        "X-Api-Key": serverEnv.NEWS_API_KEY,
      },
      next: { revalidate: 0 },
    },
  );

  if (!response.ok) {
    return buildMockNews(instrument);
  }

  const json = (await response.json()) as {
    articles?: Array<{
      title?: string;
      description?: string;
      url?: string;
      publishedAt?: string;
      source?: { name?: string };
    }>;
  };

  return (json.articles ?? [])
    .filter((article) => article.title && article.url)
    .map((article, index) => {
      const score = scoreHeadline(article.title ?? "");

      return {
        id: `${instrument.id}-news-${index}`,
        title: article.title ?? "Untitled headline",
        source: article.source?.name ?? "NewsAPI",
        url: article.url ?? "#",
        publishedAt: article.publishedAt ?? new Date().toISOString(),
        assetClasses: matchAssetClasses(article.title ?? "", instrument),
        sentiment: score.sentiment,
        impact: inferImpact(article.title ?? ""),
        summary: article.description ?? article.title ?? "No summary available.",
      };
    });
}

export function summarizeSentiment(headlines: NewsHeadline[]) {
  if (headlines.length === 0) {
    return {
      label: "neutral" as const,
      score: 0,
      summary: "No fresh headlines were available for this instrument.",
    };
  }

  const score = headlines.reduce((sum, headline) => {
    if (headline.sentiment === "positive") {
      return sum + 1;
    }

    if (headline.sentiment === "negative") {
      return sum - 1;
    }

    return sum;
  }, 0);

  const normalized = score / headlines.length;

  return {
    label:
      normalized > 0.15
        ? ("positive" as const)
        : normalized < -0.15
          ? ("negative" as const)
          : ("neutral" as const),
    score: Number((normalized * 100).toFixed(2)),
    summary:
      normalized > 0.15
        ? "Headline tone is net supportive for risk-taking."
        : normalized < -0.15
          ? "Headline tone is net defensive and risk-sensitive."
          : "Headline tone is balanced with no decisive edge.",
  };
}
