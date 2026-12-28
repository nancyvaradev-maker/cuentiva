export function normalizeCuit(value: string | undefined | null): string | null | "invalid" {
  const raw = value?.trim() ?? "";
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 11) return "invalid";
  return `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10)}`;
}

export function normalizeEmail(value: string | undefined | null): string | null | "invalid" {
  const raw = value?.trim().toLowerCase() ?? "";
  if (!raw) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) return "invalid";
  return raw;
}
