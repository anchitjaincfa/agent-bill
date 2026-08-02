const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatCents(cents: number): string {
  if (!Number.isInteger(cents) || cents < 0) {
    throw new Error("Currency values must be nonnegative integer cents.");
  }

  return usdFormatter.format(cents / 100);
}

export function formatPercentage(value: number, digits = 0): string {
  if (!Number.isFinite(value)) {
    throw new Error("Percentage values must be finite.");
  }

  return value.toFixed(digits) + "%";
}

export function formatScore(value: number, digits = 1): string {
  if (!Number.isFinite(value)) {
    throw new Error("Score values must be finite.");
  }

  return value.toFixed(digits);
}

export function formatAnnualPremium(cents: number): string {
  return formatCents(cents) + " / year";
}
