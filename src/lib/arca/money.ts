export function parseAmount(value: string | number | undefined | null): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? roundMoney(value) : null;
  const raw = value?.trim() ?? "";
  if (!raw) return null;
  const normalized = raw.includes(",") ? raw.replace(/\./g, "").replace(",", ".") : raw;
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return roundMoney(amount);
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function toCents(value: number): number {
  return Math.round(value * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

export function invoiceAmounts(input: { cbteTipo: number; neto: number; ivaRate: number }) {
  const netoCents = toCents(input.neto);
  if (input.cbteTipo === 11) {
    return { impNeto: fromCents(netoCents), impIva: 0, impTotal: fromCents(netoCents) };
  }
  const ivaCents = Math.round(netoCents * input.ivaRate);
  return {
    impNeto: fromCents(netoCents),
    impIva: fromCents(ivaCents),
    impTotal: fromCents(netoCents + ivaCents),
  };
}

export const IVA_RATES = [
  { id: 5, label: "21%", rate: 0.21 },
  { id: 4, label: "10,5%", rate: 0.105 },
  { id: 6, label: "27%", rate: 0.27 },
  { id: 3, label: "0%", rate: 0 },
] as const;

export const IVA_CONDITIONS = [
  { id: 1, label: "Responsable inscripto" },
  { id: 4, label: "Exento" },
  { id: 5, label: "Consumidor final" },
  { id: 6, label: "Monotributo" },
  { id: 7, label: "No categorizado" },
] as const;

export const INVOICE_TYPES = [
  { id: 1, label: "Factura A" },
  { id: 6, label: "Factura B" },
  { id: 11, label: "Factura C" },
] as const;

export const DOC_TYPES = [
  { id: 80, label: "CUIT" },
  { id: 96, label: "DNI" },
  { id: 99, label: "Consumidor final" },
] as const;

export const VEP_TAXES = [
  { id: 30, label: "IVA" },
  { id: 10, label: "Ganancias personas" },
  { id: 11, label: "Ganancias sociedades" },
  { id: 20, label: "Monotributo" },
  { id: 308, label: "Autónomos" },
] as const;

export const PAYMENT_ENTITIES = [
  { id: 1001, label: "Red Link" },
  { id: 1002, label: "Banelco" },
  { id: 1003, label: "Interbanking" },
  { id: 0, label: "QR" },
] as const;
