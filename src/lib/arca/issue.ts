import { arcaEnvironment } from "@/lib/arca/env";
import { validateInvoiceInput, type InvoiceInput } from "@/lib/arca/invoice-validate";
import { ticketForClient } from "@/lib/arca/session";
import {
  ArcaBusinessError,
  ArcaTransportError,
  authorizeInvoice,
  consultInvoice,
  lastAuthorizedNumber,
} from "@/lib/arca/wsfe";
import {
  getInvoiceByOperation,
  listUnknownInvoices,
  reserveInvoiceNumber,
  saveInvoice,
  updateInvoice,
  type Invoice,
} from "@/lib/billing-store";
import { getClientForStudio } from "@/lib/store";

export type { InvoiceInput };

async function reconcileUnknowns(studioId: string, invoice: Invoice, ticketCuit: string) {
  if (!invoice.cbteNro) return invoice;
  const session = await ticketForClient(studioId, invoice.clientId);
  const consulted = await consultInvoice({
    environment: session.environment,
    ticket: session.ticket,
    cuit: ticketCuit,
    puntoVenta: invoice.puntoVenta,
    cbteTipo: invoice.cbteTipo,
    cbteNro: invoice.cbteNro,
  });
  if (consulted.found && consulted.cae && consulted.caeVto) {
    return (
      (await updateInvoice(studioId, invoice.id, {
        status: "authorized",
        cae: consulted.cae,
        caeVto: consulted.caeVto,
        arcaError: null,
        credentialId: session.credentialId,
      })) ?? invoice
    );
  }
  return invoice;
}

export async function issueInvoice(studioId: string, item: InvoiceInput) {
  const validated = validateInvoiceInput(item);
  if (!validated.ok) return { ok: false as const, error: validated.error };

  const existing = await getInvoiceByOperation(studioId, validated.value.operationId);
  if (existing) {
    if (existing.status === "authorized") return { ok: true as const, invoice: existing };
    if (existing.status === "unknown" || existing.status === "processing") {
      try {
        const reconciled = await reconcileUnknowns(studioId, existing, existing.issuerCuit ?? "");
        if (reconciled.status === "authorized") return { ok: true as const, invoice: reconciled };
        return {
          ok: false as const,
          error: "El resultado de este envío todavía no está confirmado. Consultá el comprobante antes de reintentar.",
          invoice: reconciled,
        };
      } catch (error) {
        return {
          ok: false as const,
          error: error instanceof Error ? error.message : "No pude confirmar el comprobante.",
          invoice: existing,
        };
      }
    }
    return { ok: false as const, error: existing.arcaError ?? "Ese envío ya fue procesado.", invoice: existing };
  }

  const client = await getClientForStudio(studioId, validated.value.clientId);
  if (!client?.cuit) return { ok: false as const, error: "El cliente emisor necesita CUIT." };

  try {
    const session = await ticketForClient(studioId, client.id);
    const pending = await listUnknownInvoices(
      studioId,
      client.id,
      session.environment,
      session.puntoVenta,
      validated.value.cbteTipo,
    );
    for (const invoice of pending) {
      await reconcileUnknowns(studioId, invoice, session.cuit);
    }

    const last = await lastAuthorizedNumber({
      environment: session.environment,
      ticket: session.ticket,
      cuit: session.cuit,
      puntoVenta: session.puntoVenta,
      cbteTipo: validated.value.cbteTipo,
    });

    const reserved = await reserveInvoiceNumber({
      studioId,
      clientId: client.id,
      environment: session.environment,
      puntoVenta: session.puntoVenta,
      cbteTipo: validated.value.cbteTipo,
      lastAuthorized: last,
      invoice: {
        studioId,
        clientId: client.id,
        credentialId: session.credentialId,
        environment: session.environment,
        operationId: validated.value.operationId,
        issuerCuit: client.cuit,
        issuerName: client.name,
        cbteTipo: validated.value.cbteTipo,
        puntoVenta: session.puntoVenta,
        concepto: validated.value.concepto,
        docTipo: validated.value.docTipo,
        docNro: validated.value.docNro,
        receptorNombre: validated.value.receptorNombre,
        condicionIvaReceptor: validated.value.condicionIvaReceptor,
        fecha: validated.value.fecha,
        impNeto: validated.value.impNeto,
        impIva: validated.value.impIva,
        impTotal: validated.value.impTotal,
        ivaId: validated.value.ivaId,
      },
    });

    try {
      const authorized = await authorizeInvoice({
        environment: session.environment,
        ticket: session.ticket,
        cuit: session.cuit,
        invoice: {
          puntoVenta: session.puntoVenta,
          cbteTipo: reserved.cbteTipo,
          concepto: reserved.concepto,
          docTipo: reserved.docTipo,
          docNro: reserved.docNro,
          fecha: reserved.fecha,
          impNeto: reserved.impNeto,
          impIva: reserved.impIva,
          impTotal: reserved.impTotal,
          ivaId: reserved.ivaId,
          condicionIvaReceptor: reserved.condicionIvaReceptor,
          cbteNro: reserved.cbteNro ?? last + 1,
        },
      });
      const invoice = await updateInvoice(studioId, reserved.id, {
        status: "authorized",
        cae: authorized.cae,
        caeVto: authorized.caeVto,
        cbteNro: authorized.cbteNro,
        arcaError: authorized.observaciones,
        credentialId: session.credentialId,
      });
      return { ok: true as const, invoice: invoice ?? reserved };
    } catch (error) {
      if (error instanceof ArcaTransportError) {
        try {
          const consulted = await consultInvoice({
            environment: session.environment,
            ticket: session.ticket,
            cuit: session.cuit,
            puntoVenta: session.puntoVenta,
            cbteTipo: reserved.cbteTipo,
            cbteNro: reserved.cbteNro ?? 0,
          });
          if (consulted.found && consulted.cae && consulted.caeVto) {
            const invoice = await updateInvoice(studioId, reserved.id, {
              status: "authorized",
              cae: consulted.cae,
              caeVto: consulted.caeVto,
              arcaError: null,
            });
            return { ok: true as const, invoice: invoice ?? reserved };
          }
        } catch {
          // Keep the unknown state if consultation also fails.
        }
        const invoice = await updateInvoice(studioId, reserved.id, {
          status: "unknown",
          arcaError: "Resultado por confirmar. Consultá el comprobante antes de reintentar.",
        });
        return {
          ok: false as const,
          error: "Resultado por confirmar. Consultá el comprobante antes de reintentar.",
          invoice: invoice ?? reserved,
        };
      }

      const message = error instanceof Error ? error.message : "ARCA rechazó el comprobante.";
      const invoice = await updateInvoice(studioId, reserved.id, {
        status: error instanceof ArcaBusinessError ? "rejected" : "unknown",
        arcaError: message,
      });
      return { ok: false as const, error: message, invoice: invoice ?? reserved };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "No pude emitir la factura.";
    const invoice = await saveInvoice({
      studioId,
      clientId: client.id,
      credentialId: null,
      environment: arcaEnvironment(),
      operationId: validated.value.operationId,
      issuerCuit: client.cuit,
      issuerName: client.name,
      cbteTipo: validated.value.cbteTipo,
      puntoVenta: 0,
      cbteNro: null,
      concepto: validated.value.concepto,
      docTipo: validated.value.docTipo,
      docNro: validated.value.docNro,
      receptorNombre: validated.value.receptorNombre,
      condicionIvaReceptor: validated.value.condicionIvaReceptor,
      fecha: validated.value.fecha,
      impNeto: validated.value.impNeto,
      impIva: validated.value.impIva,
      impTotal: validated.value.impTotal,
      ivaId: validated.value.ivaId,
      cae: null,
      caeVto: null,
      status: "rejected",
      arcaError: message,
    });
    return { ok: false as const, error: message, invoice };
  }
}
