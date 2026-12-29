import { todayArca } from "@/lib/arca/env";
import { IVA_RATES, invoiceAmounts, parseAmount } from "@/lib/arca/money";

export type InvoiceInput = {
  clientId?: string;
  operationId?: string;
  cbteTipo?: number;
  concepto?: number;
  docTipo?: number;
  docNro?: string;
  receptorNombre?: string;
  condicionIvaReceptor?: number;
  neto?: string | number;
  ivaId?: number;
};

export type ValidInvoice = {
  clientId: string;
  operationId: string;
  cbteTipo: number;
  concepto: number;
  docTipo: number;
  docNro: string;
  receptorNombre: string | null;
  condicionIvaReceptor: number;
  ivaId: number | null;
  impNeto: number;
  impIva: number;
  impTotal: number;
  fecha: string;
};

export function validateInvoiceInput(item: InvoiceInput): { ok: true; value: ValidInvoice } | { ok: false; error: string } {
  const clientId = item.clientId?.trim();
  if (!clientId) return { ok: false, error: "Elegí el cliente que emite." };

  const cbteTipo = Number(item.cbteTipo);
  const concepto = Number(item.concepto ?? 2);
  const docTipo = Number(item.docTipo ?? 80);
  const condicion = Number(item.condicionIvaReceptor);
  const neto = parseAmount(item.neto);
  const iva = IVA_RATES.find((rate) => rate.id === Number(item.ivaId ?? 5));

  if (![1, 6, 11].includes(cbteTipo)) return { ok: false, error: "Elegí factura A, B o C." };
  if (![1, 2, 3].includes(concepto)) return { ok: false, error: "El concepto no es válido." };
  if (![1, 4, 5, 6, 7].includes(condicion)) {
    return { ok: false, error: "Indicá la condición frente al IVA del receptor." };
  }
  if (!neto) return { ok: false, error: "El importe neto tiene que ser mayor a 0." };

  const docNro = docTipo === 99 ? "0" : (item.docNro ?? "").replace(/\D/g, "");
  if (docTipo !== 99 && docNro.length < 7) {
    return { ok: false, error: "Revisá el documento del receptor." };
  }

  const amounts = invoiceAmounts({
    cbteTipo,
    neto,
    ivaRate: cbteTipo === 11 ? 0 : (iva?.rate ?? 0.21),
  });

  return {
    ok: true,
    value: {
      clientId,
      operationId: item.operationId?.trim() || `op_${crypto.randomUUID().replace(/-/g, "")}`,
      cbteTipo,
      concepto,
      docTipo,
      docNro,
      receptorNombre: item.receptorNombre?.trim() || null,
      condicionIvaReceptor: condicion,
      ivaId: cbteTipo === 11 ? null : (iva?.id ?? 5),
      fecha: todayArca(),
      ...amounts,
    },
  };
}
