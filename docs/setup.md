# Setup Guide

## Local development

1. Install Node.js 20+ and `pnpm`.
2. Copy `.env.example` to `.env.local`.
3. Fill in any provider keys you want to enable.
4. Install dependencies:

```bash
pnpm install
```

5. Start the app:

```bash
pnpm dev
```

6. Validate the build:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Default behavior without credentials

- Charts, news, AI insights, and watchlists still work through typed mock fallbacks.
- Binance live crypto streaming works client-side for supported crypto instruments even without backend secrets.
- Supabase auth and cloud sync remain disabled until the relevant environment variables are added.
