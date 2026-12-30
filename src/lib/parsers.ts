import { findAmounts, parseAmount, roundMoney } from "@/lib/money";
import type { BankId, CardBrandId, Movement, StatementKind } from "@/lib/types";
import { splitLines } from "@/lib/pdf-text";

const MONTHS: Record<string, string> = {
  ene: "01",
  enero: "01",
  jan: "01",
  january: "01",
  feb: "02",
  febrero: "02",
  february: "02",
  mar: "03",
  marzo: "03",
  march: "03",
  abr: "04",
  abril: "04",
  apr: "04",
  april: "04",
  may: "05",
  mayo: "05",
  jun: "06",
  junio: "06",
  june: "06",
  jul: "07",
  julio: "07",
  july: "07",
  ago: "08",
  agosto: "08",
  aug: "08",
  august: "08",
  sep: "09",
  sept: "09",
  septiembre: "09",
  setiembre: "09",
  september: "09",
  oct: "10",
  octubre: "10",
  october: "10",
  nov: "11",
  noviembre: "11",
  november: "11",
  dic: "12",
  diciembre: "12",
  dec: "12",
  december: "12",
};

const MONTH_NAME = Object.keys(MONTHS)
  .sort((a, b) => b.length - a.length)
  .join("|");

const NAMED_DATE_RE = new RegExp(
  `^(\\d{1,2})[\\/\\-\\s](${MONTH_NAME})\\.?(?:[\\/\\-\\s](\\d{2,4}))?\\b`,
  "i",
);
const NUMERIC_DATE_RE = /^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?\b/;
const DOTTED_DATE_RE = /^(\d{1,2})\.(\d{1,2})\.(\d{2,4})\b/;

const BANK_PATTERNS: { id: BankId; label: string; needles: string[] }[] = [
  { id: "galicia", label: "Banco Galicia", needles: ["banco galicia", "galicia"] },
  { id: "santander", label: "Santander", needles: ["santander"] },
  { id: "bbva", label: "BBVA", needles: ["bbva", "frances"] },
  { id: "nacion", label: "Banco Nación", needles: ["banco nacion", "banco de la nacion", "bna"] },
  { id: "macro", label: "Banco Macro", needles: ["banco macro", "macro"] },
  { id: "mercado-pago", label: "Mercado Pago", needles: ["mercado pago", "mercadopago"] },
  { id: "provincia", label: "Banco Provincia", needles: ["banco provincia", "bapro"] },
  { id: "ciudad", label: "Banco Ciudad", needles: ["banco ciudad"] },
  { id: "icbc", label: "ICBC", needles: ["icbc"] },
  { id: "hsbc", label: "HSBC", needles: ["hsbc"] },
  { id: "supervielle", label: "Supervielle", needles: ["supervielle"] },
  { id: "patagonia", label: "Banco Patagonia", needles: ["banco patagonia", "patagonia"] },
  { id: "comafi", label: "Comafi", needles: ["comafi"] },
  { id: "hipotecario", label: "Banco Hipotecario", needles: ["hipotecario"] },
  { id: "credicoop", label: "Credicoop", needles: ["credicoop"] },
  { id: "brubank", label: "Brubank", needles: ["brubank"] },
  { id: "naranja-x", label: "Naranja X", needles: ["naranja x", "naranjax"] },
  { id: "bind", label: "BIND", needles: ["banco industrial", "bind"] },
  { id: "bancor", label: "Bancor", needles: ["bancor", "banco de cordoba"] },
  { id: "santa-fe", label: "Nuevo Banco de Santa Fe", needles: ["nuevo banco de santa fe", "banco de santa fe"] },
  { id: "entre-rios", label: "Banco Entre Ríos", needles: ["banco entre rios", "banco de entre rios"] },
  { id: "corrientes", label: "Banco de Corrientes", needles: ["banco de corrientes"] },
  { id: "chaco", label: "Nuevo Banco del Chaco", needles: ["nuevo banco del chaco", "banco del chaco"] },
  { id: "neuquen", label: "Banco Provincia del Neuquén", needles: ["banco provincia del neuquen", "bpn"] },
  { id: "san-juan", label: "Banco San Juan", needles: ["banco san juan"] },
  { id: "la-pampa", label: "Banco de La Pampa", needles: ["banco de la pampa"] },
  { id: "la-rioja", label: "Banco de La Rioja", needles: ["banco de la rioja"] },
  { id: "formosa", label: "Banco de Formosa", needles: ["banco de formosa"] },
  { id: "santa-cruz", label: "Banco Santa Cruz", needles: ["banco santa cruz"] },
  { id: "chubut", label: "Banco del Chubut", needles: ["banco del chubut"] },
  { id: "tierra-del-fuego", label: "Banco de Tierra del Fuego", needles: ["tierra del fuego"] },
  { id: "municipal-rosario", label: "Banco Municipal de Rosario", needles: ["banco municipal de rosario"] },
  { id: "comercio", label: "Banco de Comercio", needles: ["banco de comercio", "banco comercio"] },
  { id: "coinag", label: "Coinag", needles: ["coinag"] },
  { id: "bica", label: "BICA", needles: ["banco bica", "bica"] },
  { id: "masventas", label: "Masventas", needles: ["masventas"] },
  { id: "roela", label: "Banco Roela", needles: ["banco roela", "roela"] },
];

export function detectBank(text: string): { id: BankId; label: string } {
  const haystack = fold(text);
  for (const bank of BANK_PATTERNS) {
    if (bank.needles.some((needle) => haystack.includes(needle))) {
      return { id: bank.id, label: bank.label };
    }
  }
  return { id: "desconocido", label: "Banco no identificado" };
}

const CARD_BRANDS: { id: CardBrandId; label: string; needles: string[] }[] = [
  { id: "mastercard", label: "Mastercard", needles: ["mastercard", "master card", "master-card"] },
  { id: "amex", label: "American Express", needles: ["american express", "amex"] },
  { id: "cabal", label: "Cabal", needles: ["cabal"] },
  { id: "naranja", label: "Naranja", needles: ["naranja"] },
  { id: "diners", label: "Diners", needles: ["diners"] },
  { id: "visa", label: "Visa", needles: ["visa"] },
];

const CARD_PRODUCTS = [
  "signature",
  "platinum",
  "black",
  "gold",
  "internacional",
  "national",
  "nacional",
  "business",
  "corporate",
  "purchasing",
];

export function detectCardBrand(text: string): { id: CardBrandId; label: string } {
  const haystack = fold(text);
  const found = CARD_BRANDS.map((brand) => ({
    ...brand,
    count: brand.needles.reduce((sum, needle) => sum + haystack.split(needle).length - 1, 0),
  }))
    .filter((brand) => brand.count > 0)
    .sort((a, b) => b.count - a.count);

  const brand = found[0];
  if (!brand) return { id: "desconocida", label: "Tarjeta no identificada" };

  const product = firstCardProduct(haystack, brand);
  const productLabel = product
    ? product === "national"
      ? "Nacional"
      : product.charAt(0).toUpperCase() + product.slice(1)
    : null;

  return {
    id: brand.id,
    label: productLabel ? `${brand.label} ${productLabel}` : brand.label,
  };
}

function firstCardProduct(
  haystack: string,
  brand: { label: string; needles: string[] },
): string | undefined {
  let best: { product: string; index: number } | null = null;
  const names = [...brand.needles, brand.label.toLowerCase()];
  for (const name of names) {
    for (const product of CARD_PRODUCTS) {
      const index = haystack.indexOf(`${name} ${product}`);
      if (index >= 0 && (best === null || index < best.index)) {
        best = { product, index };
      }
    }
  }
  return best?.product;
}

export function detectKind(text: string): StatementKind {
  const haystack = fold(text);
  if (
    haystack.includes("tarjeta de credito") ||
    haystack.includes("tarjetas de credito") ||
    haystack.includes("pago minimo") ||
    haystack.includes("resumen con vencimiento")
  ) {
    return "tarjeta";
  }
  return "cuenta";
}

function fold(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function normalizeYear(year?: string): string {
  if (!year) return "2026";
  return year.length === 2 ? `20${year}` : year;
}

function validDayMonth(day: number, month: number): boolean {
  return day >= 1 && day <= 31 && month >= 1 && month <= 12;
}

export function parseDateAtStart(line: string): { raw: string; date: string } | null {
  const named = line.match(NAMED_DATE_RE);
  if (named) {
    const day = Number(named[1]);
    const month = MONTHS[named[2].toLowerCase()];
    if (!month || !validDayMonth(day, Number(month))) return null;
    return {
      raw: named[0],
      date: `${named[1].padStart(2, "0")}/${month}/${normalizeYear(named[3])}`,
    };
  }

  const numeric = line.match(NUMERIC_DATE_RE) ?? line.match(DOTTED_DATE_RE);
  if (!numeric) return null;
  const day = Number(numeric[1]);
  const month = Number(numeric[2]);
  if (!validDayMonth(day, month)) return null;
  return {
    raw: numeric[0],
    date: `${numeric[1].padStart(2, "0")}/${numeric[2].padStart(2, "0")}/${normalizeYear(numeric[3])}`,
  };
}

function looksLikeHeader(line: string): boolean {
  const lower = line.toLowerCase();
  return (
    lower.includes("fecha") &&
    (lower.includes("saldo") ||
      lower.includes("debito") ||
      lower.includes("crédito") ||
      lower.includes("credito") ||
      lower.includes("pesos") ||
      lower.includes("dolares") ||
      lower.includes("dólares"))
  );
}

function openingFromLine(line: string): number | null {
  const label = line.match(/saldo anterior|saldo inicial|saldo al inicio/i);
  if (!label || label.index === undefined) return null;
  const afterLabel = findAmounts(line.slice(label.index + label[0].length));
  if (afterLabel.length > 0) return afterLabel[0].value;
  return findAmounts(line)[0]?.value ?? null;
}

function isPageMarker(line: string): boolean {
  return /^\d{1,3}\/\d{1,3}$/.test(line);
}

function isStatementNoise(line: string): boolean {
  const lower = fold(line);
  return (
    isPageMarker(line) ||
    looksLikeHeader(line) ||
    lower === "detalle de movimientos" ||
    lower.startsWith("fecha descripcion") ||
    lower.startsWith("operacion valor")
  );
}

function closingFromLines(lines: string[]): number | null {
  let closing: number | null = null;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!/saldo actual/.test(fold(line))) continue;
    const sameLine = findAmounts(line);
    if (sameLine.length > 0) {
      closing = sameLine[0].value;
      continue;
    }
    const next = lines[index + 1];
    if (!next) continue;
    const nextAmounts = findAmounts(next);
    if (nextAmounts.length > 0) closing = nextAmounts[0].value;
  }
  return closing;
}

function descriptionFrom(line: string, dateMatch: string, amounts: { raw: string }[]): string {
  let text = line.slice(dateMatch.length).trim();
  for (const amount of amounts) {
    text = text.replace(amount.raw, " ");
  }
  return text.replace(/\$/g, " ").replace(/\s+/g, " ").trim() || "Movimiento";
}

function cardCurrencies(
  line: string,
  amounts: { value: number }[],
): { pesos: number | null; dollars: number | null } {
  if (amounts.length === 0) return { pesos: null, dollars: null };
  if (amounts.length >= 2) {
    return { pesos: amounts[0].value, dollars: amounts[1].value };
  }
  const haystack = fold(line);
  if (haystack.includes("u$s") || haystack.includes("usd") || haystack.includes("dolar")) {
    return { pesos: null, dollars: amounts[0].value };
  }
  return { pesos: amounts[0].value, dollars: null };
}

function splitCardDescription(raw: string): {
  description: string;
  coupon: string | null;
  installment: string | null;
} {
  let text = raw.replace(/\b\d{13,19}\b/g, " ").replace(/\s+/g, " ").trim();
  const installmentMatch = text.match(/\bC\.?\s*(\d{1,2}\/\d{1,2})\b/i);
  const installment = installmentMatch?.[1] ?? null;
  if (installmentMatch) text = text.replace(installmentMatch[0], " ");

  const couponMatch = [...text.matchAll(/\b\d{5,6}\b/g)].at(-1);
  const coupon = couponMatch?.[0] ?? null;
  if (couponMatch?.index !== undefined) {
    text = `${text.slice(0, couponMatch.index)} ${text.slice(couponMatch.index + couponMatch[0].length)}`;
  }

  return {
    description: text.replace(/\s+/g, " ").trim() || "Movimiento",
    coupon,
    installment,
  };
}

function toCardMovement(
  date: string,
  rawDescription: string,
  pesos: number | null,
  dollars: number | null,
): Omit<Movement, "balanceOk" | "balanceDiff"> {
  const split = splitCardDescription(rawDescription);
  const amount = pesos ?? dollars ?? 0;
  const concept =
    amount < 0 || /\b(pago|bonif|credito|reintegro)\b/.test(fold(split.description)) ? "pago" : "consumo";
  return {
    date,
    description: split.description,
    debit: amount > 0 ? amount : null,
    credit: amount < 0 ? Math.abs(amount) : null,
    amount,
    balance: null,
    coupon: split.coupon,
    installment: split.installment,
    pesos,
    dollars,
    concept,
  };
}

function toMovement(
  date: string,
  description: string,
  amounts: { value: number }[],
): Omit<Movement, "balanceOk" | "balanceDiff"> | null {
  if (amounts.length === 0) return null;

  if (amounts.length >= 3) {
    const debit = Math.abs(amounts[0].value);
    const credit = Math.abs(amounts[1].value);
    const balance = amounts[2].value;
    const amount = credit > 0 && debit === 0 ? credit : debit > 0 && credit === 0 ? -debit : roundMoney(credit - debit);
    return {
      date,
      description,
      debit: debit || null,
      credit: credit || null,
      amount,
      balance,
    };
  }

  if (amounts.length === 2) {
    const amount = amounts[0].value;
    return {
      date,
      description,
      debit: amount < 0 ? Math.abs(amount) : null,
      credit: amount > 0 ? amount : null,
      amount,
      balance: amounts[1].value,
    };
  }

  const amount = amounts[0].value;
  return {
    date,
    description,
    debit: amount < 0 ? Math.abs(amount) : null,
    credit: amount > 0 ? amount : null,
    amount,
    balance: null,
  };
}

export function parseStatement(
  text: string,
  kind: StatementKind = detectKind(text),
): {
  kind: StatementKind;
  openingBalance: number | null;
  closingBalance: number | null;
  movements: Omit<Movement, "balanceOk" | "balanceDiff">[];
} {
  const lines = splitLines(text);
  let openingBalance: number | null = null;
  const movements: Omit<Movement, "balanceOk" | "balanceDiff">[] = [];
  let pending: { date: string; raw: string; text: string } | null = null;

  const emitPending = () => {
    if (!pending) return;
    const amounts = findAmounts(pending.text);
    if (amounts.length === 0) {
      pending = null;
      return;
    }

    if (kind === "tarjeta") {
      const currencies = cardCurrencies(pending.text, amounts);
      if (currencies.pesos !== null || currencies.dollars !== null) {
        movements.push(
          toCardMovement(
            pending.date,
            descriptionFrom(pending.text, pending.raw, amounts),
            currencies.pesos,
            currencies.dollars,
          ),
        );
      }
      pending = null;
      return;
    }

    const movement = toMovement(
      pending.date,
      descriptionFrom(pending.text, pending.raw, amounts),
      amounts,
    );
    if (movement) movements.push(movement);
    pending = null;
  };

  for (const line of lines) {
    if (openingBalance === null) {
      const opening = openingFromLine(line);
      if (opening !== null) {
        openingBalance = opening;
        continue;
      }
    }

    if (isStatementNoise(line)) continue;

    const dateMatch = parseDateAtStart(line);
    if (dateMatch) {
      emitPending();
      pending = { date: dateMatch.date, raw: dateMatch.raw, text: line };
      if (findAmounts(line).length > 0) emitPending();
      continue;
    }

    if (!pending) continue;
    pending.text = `${pending.text} ${line}`;
    if (findAmounts(pending.text).length > 0) emitPending();
  }

  emitPending();

  if (openingBalance === null) {
    const loose = text.match(/saldo (?:anterior|inicial|al inicio)[:\s$]+(-?\d{1,3}(?:\.\d{3})*,\d{2})/i);
    if (loose) openingBalance = parseAmount(loose[1]);
  }

  return {
    kind,
    openingBalance,
    closingBalance: kind === "tarjeta" ? closingFromLines(lines) : null,
    movements,
  };
}
