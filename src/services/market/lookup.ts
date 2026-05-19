import type { AssetClass } from "@/types";

import { instrumentRegistry } from "@/services/market/instrument-registry";

// Build search indices on module load for fast lookups
const searchIndices = (() => {
  const symbolMap = new Map<string, typeof instrumentRegistry[number]>();
  const idMap = new Map<string, typeof instrumentRegistry[number]>();
  const slugMap = new Map<string, typeof instrumentRegistry[number]>();
  const tagMap = new Map<string, typeof instrumentRegistry[number][]>();
  const assetClassMap = new Map<AssetClass, typeof instrumentRegistry[number][]>();

  for (const instrument of instrumentRegistry) {
    symbolMap.set(instrument.symbol.toUpperCase(), instrument);
    idMap.set(instrument.id.toUpperCase(), instrument);
    slugMap.set(instrument.slug.toUpperCase(), instrument);

    // Tag indexing
    for (const tag of instrument.tags) {
      const key = tag.toLowerCase();
      const list = tagMap.get(key as unknown as string) ?? [];
      if (!list.includes(instrument)) {
        list.push(instrument);
      }
      tagMap.set(key as unknown as string, list);
    }

    // Asset class indexing
    const classList = assetClassMap.get(instrument.assetClass) ?? [];
    if (!classList.includes(instrument)) {
      classList.push(instrument);
    }
    assetClassMap.set(instrument.assetClass, classList);
  }

  return {
    symbolMap,
    idMap,
    slugMap,
    tagMap,
    assetClassMap,
  };
})();

export function getInstrumentById(id: string) {
  return searchIndices.idMap.get(id.toUpperCase());
}

export function getInstrumentBySlug(slug: string) {
  return searchIndices.slugMap.get(slug.toUpperCase());
}

export function getInstrumentBySymbol(symbol: string) {
  const normalized = symbol.trim().toUpperCase();

  return (
    searchIndices.symbolMap.get(normalized) ??
    searchIndices.idMap.get(normalized)
  );
}

export function getInstrumentsByAssetClass(assetClass: AssetClass) {
  return searchIndices.assetClassMap.get(assetClass) ?? [];
}

export function getInstrumentsByTag(tag: string) {
  return searchIndices.tagMap.get(tag.toLowerCase() as unknown as string) ?? [];
}

export function searchInstruments(query: string, limit = 20) {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return instrumentRegistry.slice(0, limit);
  }

  const results: typeof instrumentRegistry = [];
  const seen = new Set<string>();

  // Priority 1: Exact matches (symbol, id)
  for (const instrument of instrumentRegistry) {
    if (
      instrument.symbol.toLowerCase() === normalized ||
      instrument.id.toLowerCase() === normalized
    ) {
      if (!seen.has(instrument.id)) {
        results.push(instrument);
        seen.add(instrument.id);
      }
    }
  }

  // Priority 2: Prefix matches (symbol, name, tags)
  for (const instrument of instrumentRegistry) {
    if (!seen.has(instrument.id)) {
      if (
        instrument.symbol.toLowerCase().startsWith(normalized) ||
        instrument.name.toLowerCase().startsWith(normalized) ||
        instrument.tags.some((tag) => tag.toLowerCase().startsWith(normalized))
      ) {
        results.push(instrument);
        seen.add(instrument.id);
      }
    }
  }

  // Priority 3: Substring matches (name, description, tags)
  for (const instrument of instrumentRegistry) {
    if (!seen.has(instrument.id)) {
      if (
        instrument.symbol.toLowerCase().includes(normalized) ||
        instrument.name.toLowerCase().includes(normalized) ||
        instrument.assetClass.toLowerCase().includes(normalized) ||
        instrument.description.toLowerCase().includes(normalized) ||
        instrument.tags.some((tag) => tag.toLowerCase().includes(normalized))
      ) {
        results.push(instrument);
        seen.add(instrument.id);
      }
    }
  }

  return results.slice(0, limit);
}

export function getInstrumentsByAssetClassAndTag(
  assetClass: AssetClass,
  tag: string,
) {
  return instrumentRegistry.filter(
    (instrument) =>
      instrument.assetClass === assetClass &&
      instrument.tags.some((t) => t.toLowerCase() === tag.toLowerCase()),
  );
}
