const AMOUNT_RE = /-?\d{1,3}(?:\.\d{3})*,\d{2}|-?\d+,\d{2}/g;

export function parseAmount(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s/g, "");
  if (!cleaned) return null;
  const negative = cleaned.startsWith("-") || cleaned.endsWith("-");
  const digits = cleaned.replace(/[^\d,]/g, "").replace(",", ".");
  const value = Number(digits);
  if (!Number.isFinite(value)) return null;
  return negative ? -Math.abs(value) : value;
}

export function findAmounts(line: string): { raw: string; value: number; index: number }[] {
  const matches: { raw: string; value: number; index: number }[] = [];
  for (const match of line.matchAll(AMOUNT_RE)) {
    const value = parseAmount(match[0]);
    if (value === null || match.index === undefined) continue;
    matches.push({ raw: match[0], value, index: match.index });
  }
  return matches;
}

export function formatAmount(value: number | null): string {
  if (value === null) return "—";
  return new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
