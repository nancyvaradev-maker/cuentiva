import { applyBalanceChain, applyCardChain } from "@/lib/balance";
import { buildExcel } from "@/lib/excel";
import { applyImputationsToStatements } from "@/lib/imputations";
import { extractPdfText } from "@/lib/pdf-text";
import { detectBank, detectCardBrand, detectKind, parseStatement } from "@/lib/parsers";
import type { Imputation } from "@/lib/store";
import type { ConvertResponse, StatementKind, StatementResult } from "@/lib/types";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_FILES = 5;

export async function convertPdfFiles(
  files: File[],
  kind: StatementKind,
  options?: { imputations?: Imputation[] },
): Promise<ConvertResponse> {
  if (files.length === 0) {
    return { ok: false, code: "empty", error: "Subí al menos un PDF del homebanking." };
  }
  if (files.length > MAX_FILES) {
    return { ok: false, code: "too-large", error: "Podés convertir hasta 5 PDF por vez." };
  }

  const statements: StatementResult[] = [];

  for (const file of files) {
    const converted = await convertOnePdf(file, kind);
    if (!converted.ok) return converted;
    statements.push(converted.statement);
  }

  const classified = applyImputationsToStatements(statements, options?.imputations ?? []);
  const excel = await buildExcel(classified);
  return {
    ok: true,
    statements: classified,
    excelBase64: excel.toString("base64"),
    excelName:
      statements.length === 1
        ? kind === "tarjeta"
          ? "resumen-tarjeta-cuentiva.xlsx"
          : "extracto-cuentiva.xlsx"
        : kind === "tarjeta"
          ? "resumenes-tarjeta-cuentiva.xlsx"
          : "extractos-cuentiva.xlsx",
  };
}

export async function convertOnePdf(
  file: File,
  kind: StatementKind,
): Promise<{ ok: true; statement: StatementResult } | Extract<ConvertResponse, { ok: false }>> {
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, code: "too-large", error: `${file.name} supera los 8 MB.` };
  }
  if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
    return { ok: false, code: "invalid", error: `${file.name} no es un PDF.` };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  let text = "";
  try {
    text = await extractPdfText(bytes);
  } catch {
    return {
      ok: false,
      code: "unsupported",
      error: `No pude leer ${file.name}. Tiene que ser un PDF digital, con texto seleccionable.`,
    };
  }

  if (text.replace(/\s/g, "").length < 20) {
    return {
      ok: false,
      code: "unsupported",
      error: `${file.name} no tiene texto seleccionable. Si es un escaneo o una foto, esta versión no lo puede leer.`,
    };
  }

  const bank = detectBank(text);
  const card = kind === "tarjeta" ? detectCardBrand(text) : null;
  const detected = detectKind(text);
  if (kind === "cuenta" && detected === "tarjeta") {
    return {
      ok: false,
      code: "unsupported",
      error: `${file.name} parece un resumen de tarjeta de crédito. Subilo en la carga de tarjeta.`,
    };
  }
  if (kind === "tarjeta" && detected === "cuenta" && looksLikeAccountStatement(text)) {
    return {
      ok: false,
      code: "unsupported",
      error: `${file.name} parece un extracto de cuenta. Subilo en la carga de cuenta.`,
    };
  }

  const parsed = parseStatement(text, kind);
  if (parsed.movements.length === 0) {
    return {
      ok: false,
      code: "unsupported",
      error:
        kind === "tarjeta"
          ? `No encontré consumos en ${file.name}. Tiene que ser el PDF original del resumen de tarjeta.`
          : `No encontré movimientos en ${file.name}. Tiene que ser el PDF original del extracto de cuenta.`,
    };
  }

  const chain =
    kind === "tarjeta"
      ? applyCardChain(parsed.openingBalance, parsed.closingBalance, parsed.movements)
      : applyBalanceChain(parsed.openingBalance, parsed.movements);

  return {
    ok: true,
    statement: {
      filename: file.name,
      bank: bank.id,
      bankLabel: bank.label,
      cardBrand: card?.id ?? null,
      cardLabel: card?.label ?? null,
      kind,
      openingBalance: parsed.openingBalance,
      closingBalance: chain.closingBalance,
      movements: chain.movements,
      verifiedCount: chain.verifiedCount,
      mismatchCount: chain.mismatchCount,
    },
  };
}

function looksLikeAccountStatement(text: string): boolean {
  const haystack = text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  return (
    haystack.includes("cuenta corriente") ||
    haystack.includes("caja de ahorro") ||
    haystack.includes("extracto de cuenta") ||
    haystack.includes("resumen de cuenta")
  );
}
