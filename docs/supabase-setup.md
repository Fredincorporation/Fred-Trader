# Supabase Setup Guide

1. Create a new Supabase project.
2. In the SQL editor, run [supabase/schema.sql](/C:/Users/fred/Documents/Fred%20Trader/supabase/schema.sql).
3. In Authentication:
   - Enable email/password sign-in.
   - Add your local URL `http://localhost:3000` and your Vercel production URL to redirect settings.
4. Copy these values into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Restart the dev server.

## What the schema enables

- `user_preferences`: default symbol, timeframe, layout, provider mode, theme
- `watchlists` and `watchlist_items`: cloud watchlist persistence
- `historical_candles`: normalized candle storage for backtesting and audits
- `ai_analysis_history`: saved AI insight outputs
- `alerts`: future-ready alert persistence

## Recommended next Supabase steps

- Add database backups if you plan to persist long-running historical candles.
- Add Edge Functions later if you want scheduled candle ingestion or alert dispatching.
- Consider a background job to archive market data independently from request-time caching.
