import { arcaEnvironment, todayArca } from "@/lib/arca/env";
import { isStudio, requireCoworkStudio } from "@/lib/arca/guard";
import { IVA_RATES, parseAmount, roundMoney } from "@/lib/arca/money";
import { ticketForClient } from "@/lib/arca/session";
import { authorizeInvoice, lastAuthorizedNumber } from "@/lib/arca/wsfe";
import { listInvoices, saveInvoice } from "@/lib/billing-store";
import { getClientForStudio } from "@/lib/store";

type InvoiceInput = {
  clientId?: string;
  cbteTipo?: number;
  concepto?: number;
  docTipo?: number;
  docNro?: string;
  receptorNombre?: string;
  condicionIvaReceptor?: number;
  neto?: string | number;
  ivaId?: number;
};

export async function GET() {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;
  return Response.json({ invoices: await listInvoices(studio.id) });
}

export async function POST(request: Request) {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;

  const body = (await request.json()) as InvoiceInput & { items?: InvoiceInput[] };
  const items = body.items?.length ? body.items : [body];
  const results = [];

  for (const item of items) {
    results.push(await issueOne(studio.id, item));
  }

  const failed = results.filter((item) => !item.ok).length;
  return Response.json({ results, invoices: await listInvoices(studio.id) }, { status: failed && failed === results.length ? 400 : 200 });
}

async function issueOne(studioId: string, item: InvoiceInput) {
  const clientId = item.clientId?.trim();
  if (!clientId) return { ok: false as const, error: "Elegí el cliente que emite." };

  const client = await getClientForStudio(studioId, clientId);
  if (!client?.cuit) return { ok: false as const, error: "El cliente emisor necesita CUIT." };

  const cbteTipo = Number(item.cbteTipo);
  const concepto = Number(item.concepto ?? 2);
  const docTipo = Number(item.docTipo ?? 80);
  const condicion = Number(item.condicionIvaReceptor);
  const neto = parseAmount(item.neto);
  const iva = IVA_RATES.find((rate) => rate.id === Number(item.ivaId ?? 5));

  if (![1, 6, 11].includes(cbteTipo)) return { ok: false as const, error: "Elegí factura A, B o C." };
  if (![1, 2, 3].includes(concepto)) return { ok: false as const, error: "El concepto no es válido." };
  if (![1, 4, 5, 6, 7].includes(condicion)) {
    return { ok: false as const, error: "Indicá la condición frente al IVA del receptor." };
  }
  if (!neto) return { ok: false as const, error: "El importe neto tiene que ser mayor a 0." };

  const docNro = docTipo === 99 ? "0" : (item.docNro ?? "").replace(/\D/g, "");
  if (docTipo !== 99 && docNro.length < 7) {
    return { ok: false as const, error: "Revisá el documento del receptor." };
  }

  const impNeto = cbteTipo === 11 ? neto : neto;
  const impIva = cbteTipo === 11 ? 0 : roundMoney(impNeto * (iva?.rate ?? 0.21));
  const impTotal = roundMoney(impNeto + impIva);
  const fecha = todayArca();

  try {
    const session = await ticketForClient(studioId, clientId);
    const last = await lastAuthorizedNumber({
      environment: session.environment,
      ticket: session.ticket,
      cuit: session.cuit,
      puntoVenta: session.puntoVenta,
      cbteTipo,
    });
    const authorized = await authorizeInvoice({
      environment: session.environment,
      ticket: session.ticket,
      cuit: session.cuit,
      invoice: {
        puntoVenta: session.puntoVenta,
        cbteTipo,
        concepto,
        docTipo,
        docNro,
        fecha,
        impNeto: cbteTipo === 11 ? impTotal : impNeto,
        impIva,
        impTotal,
        ivaId: cbteTipo === 11 ? null : (iva?.id ?? 5),
        condicionIvaReceptor: condicion,
        cbteNro: last + 1,
      },
    });

    const invoice = await saveInvoice({
      studioId,
      clientId,
      credentialId: session.credentialId,
      environment: session.environment,
      cbteTipo,
      puntoVenta: session.puntoVenta,
      cbteNro: authorized.cbteNro,
      concepto,
      docTipo,
      docNro,
      receptorNombre: item.receptorNombre?.trim() || null,
      condicionIvaReceptor: condicion,
      fecha,
      impNeto: cbteTipo === 11 ? impTotal : impNeto,
      impIva,
      impTotal,
      ivaId: cbteTipo === 11 ? null : (iva?.id ?? 5),
      cae: authorized.cae,
      caeVto: authorized.caeVto,
      status: "authorized",
      arcaError: authorized.observaciones,
    });
    return { ok: true as const, invoice };
  } catch (error) {
    const message = error instanceof Error ? error.message : "No pude emitir la factura.";
    const invoice = await saveInvoice({
      studioId,
      clientId,
      credentialId: null,
      environment: arcaEnvironment(),
      cbteTipo,
      puntoVenta: 0,
      cbteNro: null,
      concepto,
      docTipo,
      docNro,
      receptorNombre: item.receptorNombre?.trim() || null,
      condicionIvaReceptor: condicion,
      fecha,
      impNeto: cbteTipo === 11 ? impTotal : impNeto,
      impIva,
      impTotal,
      ivaId: cbteTipo === 11 ? null : (iva?.id ?? 5),
      cae: null,
      caeVto: null,
      status: "rejected",
      arcaError: message,
    });
    return { ok: false as const, error: message, invoice };
  }
}
