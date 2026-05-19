# FlowbitX

A production-grade multi-asset AI trading analysis platform built with Next.js 15, React 19, TypeScript, Tailwind CSS, Zustand, React Query, Lightweight Charts, Supabase, and the OpenAI API.

## Features

- Multi-asset instrument registry for forex, metals, indices, commodities, crypto, and future-ready stocks
- Unified market data abstraction: `MarketDataService -> ProviderAdapter -> NormalizedData -> UI`
- Provider adapters for Binance, OANDA, Twelve Data, Finnhub, Alpha Vantage, Polygon, and mock fallback mode
- Live crypto chart streaming via Binance websockets
- Candlestick charts with EMA, SMA, Bollinger Bands, RSI, MACD, volume, and support/resistance overlays
- Universal symbol search and local watchlist management
- News aggregation with sentiment scoring and fallback mock feeds
- Hybrid AI analysis pipeline with heuristic analysis plus optional OpenAI refinement
- Supabase Auth and cloud sync endpoints for preferences and watchlists
- Historical candle and AI analysis persistence architecture for backtesting-ready workflows

## Routes

- `/` dashboard
- `/markets/[symbol]` market detail workspace
- `/watchlist` saved instruments
- `/ai-insights` analysis history
- `/settings` preferences and sync controls
- `/login`
- `/register`

## Stack

- Next.js 15 App Router
- React 19
- TypeScript strict mode
- Tailwind CSS v4
- Zustand
- TanStack React Query
- Lightweight Charts
- Supabase SSR + Supabase JS
- OpenAI Node SDK

## Project Structure

```text
src/
  app/
    api/
  components/
  features/
  hooks/
  lib/
    env.ts
    supabase/
  store/
  types/
  utils/
  services/
    market/
    news/
    persistence/
  indicators/
  ai-engine/
supabase/
docs/
```

## Quick Start

1. Copy `.env.example` to `.env.local`.
2. Add whichever provider credentials you want to enable.
3. Install dependencies:

```bash
pnpm install
```

4. Start the app:

```bash
pnpm dev
```

5. Validate the build:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Environment Variables

See [.env.example](/C:/Users/fred/Documents/Fred%20Trader/.env.example) for the full list.

Required only when enabling a specific integration:

- Supabase: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- OpenAI: `OPENAI_API_KEY`, optional `OPENAI_MODEL`
- NewsAPI: `NEWS_API_KEY`
- Finnhub: `FINNHUB_API_KEY`
- Twelve Data: `TWELVE_DATA_API_KEY`
- Alpha Vantage: `ALPHA_VANTAGE_API_KEY`
- Polygon: `POLYGON_API_KEY`
- OANDA: `OANDA_API_KEY`, `OANDA_ACCOUNT_ID`, optional `OANDA_BASE_URL`

## Setup and Deployment Docs

- Local setup: [docs/setup.md](/C:/Users/fred/Documents/Fred%20Trader/docs/setup.md)
- Vercel deployment: [docs/deployment-vercel.md](/C:/Users/fred/Documents/Fred%20Trader/docs/deployment-vercel.md)
- Supabase setup: [docs/supabase-setup.md](/C:/Users/fred/Documents/Fred%20Trader/docs/supabase-setup.md)
- SQL schema: [supabase/schema.sql](/C:/Users/fred/Documents/Fred%20Trader/supabase/schema.sql)

## Notes

- The app remains functional without third-party credentials through typed mock fallbacks.
- Binance live streaming works for supported crypto instruments directly in the browser.
- Provider-specific response shapes are normalized before the UI consumes them.
- Supabase-backed history and cloud sync activate automatically once credentials and schema are in place.
