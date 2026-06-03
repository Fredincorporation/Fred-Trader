import type {
  CandleRequest,
  MarketDataProvider,
  MarketSubscription,
  QuoteRequest,
} from "@/types";
import { normalizeQuote } from "@/services/market/normalization";

const baseUrl = "https://api.geckoterminal.com/api/v2";
const acceptHeader = "application/json;version=20230203";

function parseGeckoSymbol(raw?: string) {
  if (!raw) return null;
  const [network, address] = raw.split(/[:/]/).map((part) => part.trim());
  if (!network || !address) return null;
  return { network, address: address.toLowerCase() };
}

async function fetchJson<T>(url: string) {
  const response = await fetch(url, {
    headers: {
      Accept: acceptHeader,
      "Content-Type": "application/json",
    },
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error(`GeckoTerminal request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export const geckoterminalProvider: MarketDataProvider = {
  id: "geckoterminal",
  label: "GeckoTerminal",
  supportsAssetClass: (assetClass) => assetClass === "crypto",

  async getCandles(request) {
    if (!parseGeckoSymbol(request.instrument.providerSymbols.geckoterminal)) {
      throw new Error("Missing GeckoTerminal token symbol for instrument");
    }
    return [];
  },

  async getQuote(request) {
    const symbol = parseGeckoSymbol(request.instrument.providerSymbols.geckoterminal);
    if (!symbol) {
      throw new Error("Missing GeckoTerminal token symbol for instrument");
    }

    const json = await fetchJson<{
      data?: {
        attributes?: {
          token_prices?: Record<string, string>;
        };
      };
    }>(
      `${baseUrl}/simple/networks/${symbol.network}/token_price/${encodeURIComponent(
        symbol.address,
      )}`,
    );

    const priceText =
      json.data?.attributes?.token_prices?.[symbol.address] ??
      Object.values(json.data?.attributes?.token_prices ?? {})[0];

    if (!priceText) {
      throw new Error("GeckoTerminal price not available for token");
    }

    return normalizeQuote(request.instrument, "geckoterminal", {
      price: Number(priceText),
      change: 0,
      changePercent: 0,
      timestamp: Date.now(),
    });
  },

  async subscribe(request): Promise<MarketSubscription> {
    const symbol = parseGeckoSymbol(request.instrument.providerSymbols.geckoterminal);
    if (!symbol) {
      throw new Error("Missing GeckoTerminal token symbol for instrument");
    }

    const interval = setInterval(async () => {
      try {
        request.onQuote?.(await geckoterminalProvider.getQuote(request));
      } catch (error) {
        request.onError?.(
          error instanceof Error ? error : new Error("GeckoTerminal polling failed"),
        );
      }
    }, 15_000);

    return {
      unsubscribe() {
        clearInterval(interval);
      },
    };
  },
};
