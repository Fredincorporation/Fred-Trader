# Vercel Deployment

1. Push the repository to GitHub.
2. Import the project into Vercel.
3. Set the framework preset to Next.js.
4. Add the environment variables from `.env.example` in the Vercel project settings.
5. If you are using Supabase Auth, add your deployed domain to the Supabase redirect URLs.
6. Deploy.

## Recommended environment variables

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `NEWS_API_KEY`
- `FINNHUB_API_KEY`
- `TWELVE_DATA_API_KEY`
- `ALPHA_VANTAGE_API_KEY`
- `POLYGON_API_KEY`
- `OANDA_API_KEY`
- `OANDA_ACCOUNT_ID`
- `OANDA_BASE_URL`

## Notes

- The app gracefully falls back to mock data when optional market-data keys are absent.
- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only. Never expose it to the browser.
- If you only want crypto streaming plus local mock fallbacks, you can deploy with only the Supabase and OpenAI variables unset.
