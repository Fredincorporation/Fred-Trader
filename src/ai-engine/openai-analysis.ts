import OpenAI from "openai";

import { serverEnv } from "@/lib/env";
import type { AnalysisContext, AnalysisResult } from "@/types";

export async function refineAnalysisWithOpenAI(
  context: AnalysisContext,
  fallback: AnalysisResult,
): Promise<AnalysisResult> {
  if (!serverEnv.OPENAI_API_KEY) {
    return fallback;
  }

  const client = new OpenAI({
    apiKey: serverEnv.OPENAI_API_KEY,
  });

  const response = await client.responses.create({
    model: serverEnv.OPENAI_MODEL,
    input: [
      {
        role: "system",
        content: [
          {
            type: "input_text",
            text:
              "You are an institutional multi-asset market analyst. Return valid JSON only with fields signal, confidence, bias, risk, summary, reasoning, entryPrice, tpLevels, slPrice, positionSizeHint, strategy.",
          },
        ],
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: JSON.stringify({
              instrument: context.instrument,
              quote: context.quote,
              indicators: context.indicators,
              marketTrend: context.marketTrend,
              volatility: context.volatility,
              newsSentiment: context.newsSentiment,
              headlines: context.headlines,
              fallback,
            }),
          },
        ],
      },
    ],
  });

  try {
    const parsed = JSON.parse(response.output_text) as {
      signal?: AnalysisResult["signal"];
      confidence?: number;
      bias?: AnalysisResult["bias"];
      risk?: AnalysisResult["risk"];
      summary?: string;
      reasoning?: string[];
      entryPrice?: number | null;
      tpLevels?: number[] | null;
      slPrice?: number | null;
      positionSizeHint?: number | null;
      strategy?: string | null;
    };

    return {
      ...fallback,
      signal: parsed.signal ?? fallback.signal,
      confidence: parsed.confidence ?? fallback.confidence,
      bias: parsed.bias ?? fallback.bias,
      risk: parsed.risk ?? fallback.risk,
      summary: parsed.summary ?? fallback.summary,
      reasoning: Array.isArray(parsed.reasoning) ? parsed.reasoning : fallback.reasoning,
      entryPrice: typeof parsed.entryPrice === "number" ? parsed.entryPrice : fallback.entryPrice ?? null,
      tpLevels: Array.isArray(parsed.tpLevels) ? parsed.tpLevels : fallback.tpLevels ?? null,
      slPrice: typeof parsed.slPrice === "number" ? parsed.slPrice : fallback.slPrice ?? null,
      positionSizeHint: typeof parsed.positionSizeHint === "number" ? parsed.positionSizeHint : fallback.positionSizeHint ?? null,
      strategy: parsed.strategy ?? fallback.strategy ?? null,
    };
  } catch {
    return fallback;
  }
}
