import { z } from "zod";

const serverEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  OPENAI_API_KEY: z.string().min(1).optional(),
  OPENAI_MODEL: z.string().min(1).default("gpt-4.1-mini"),
  NEWS_API_KEY: z.string().min(1).optional(),
  FINNHUB_API_KEY: z.string().min(1).optional(),
  TWELVE_DATA_API_KEY: z.string().min(1).optional(),
  ALPHA_VANTAGE_API_KEY: z.string().min(1).optional(),
  POLYGON_API_KEY: z.string().min(1).optional(),
  OANDA_API_KEY: z.string().min(1).optional(),
  OANDA_ACCOUNT_ID: z.string().min(1).optional(),
  OANDA_BASE_URL: z.string().url().default("https://api-fxpractice.oanda.com"),
});

export const serverEnv = serverEnvSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_MODEL: process.env.OPENAI_MODEL,
  NEWS_API_KEY: process.env.NEWS_API_KEY,
  FINNHUB_API_KEY: process.env.FINNHUB_API_KEY,
  TWELVE_DATA_API_KEY: process.env.TWELVE_DATA_API_KEY,
  ALPHA_VANTAGE_API_KEY: process.env.ALPHA_VANTAGE_API_KEY,
  POLYGON_API_KEY: process.env.POLYGON_API_KEY,
  OANDA_API_KEY: process.env.OANDA_API_KEY,
  OANDA_ACCOUNT_ID: process.env.OANDA_ACCOUNT_ID,
  OANDA_BASE_URL: process.env.OANDA_BASE_URL,
});

export const publicEnv = {
  supabaseUrl: serverEnv.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: serverEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
};

export function hasSupabaseEnv() {
  return Boolean(publicEnv.supabaseUrl && publicEnv.supabaseAnonKey);
}

export function hasOpenAIEnv() {
  return Boolean(serverEnv.OPENAI_API_KEY);
}
