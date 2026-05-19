export function formatPercent(value: number) {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "always",
  });

  return formatter.format(value / 100);
}

export function formatPrice(value: number, maximumFractionDigits = 2) {
  const safeFractionDigits = Number.isFinite(maximumFractionDigits)
    ? Math.min(Math.max(Math.trunc(maximumFractionDigits), 0), 20)
    : 2;
  
  const safeMinimumFractionDigits = Math.min(2, safeFractionDigits);

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: safeMinimumFractionDigits,
    maximumFractionDigits: safeFractionDigits,
  }).format(value);
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}
