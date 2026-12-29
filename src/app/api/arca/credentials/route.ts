import {
  createArcaKeyAndCsr,
  certificateCuit,
  certificateExpired,
  certificateMatchesKey,
  certificateValidity,
  normalizeCertificatePem,
} from "@/lib/arca/certs";
import { arcaEnvironment, cuitDigits } from "@/lib/arca/env";
import { isStudio, requireCoworkStudio } from "@/lib/arca/guard";
import { decryptSecret, encryptSecret } from "@/lib/arca/secrets";
import { ticketForClient } from "@/lib/arca/session";
import { lastAuthorizedNumber } from "@/lib/arca/wsfe";
import {
  getCredential,
  listCredentials,
  saveCertificate,
  saveCredentialDraft,
  savePuntoVenta,
} from "@/lib/billing-store";
import { getClientForStudio } from "@/lib/store";

export async function GET() {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;
  return Response.json({
    environment: arcaEnvironment(),
    credentials: await listCredentials(studio.id, arcaEnvironment()),
  });
}

export async function POST(request: Request) {
  const studio = await requireCoworkStudio();
  if (!isStudio(studio)) return studio;

  const body = (await request.json()) as {
    action?: "csr" | "certificate" | "punto-venta" | "test";
    clientId?: string;
    certificate?: string;
    puntoVenta?: number;
  };
  const clientId = body.clientId?.trim();
  if (!clientId) return Response.json({ error: "Elegí un cliente." }, { status: 400 });

  const client = await getClientForStudio(studio.id, clientId);
  if (!client) return Response.json({ error: "No encontré ese cliente." }, { status: 404 });
  if (!client.cuit) return Response.json({ error: "El cliente necesita CUIT para facturar." }, { status: 400 });

  const environment = arcaEnvironment();

  try {
    if (body.action === "csr") {
      const alias = `cuentiva${client.id.replace(/[^a-zA-Z0-9]/g, "").slice(-8)}`;
      const material = createArcaKeyAndCsr({
        cuit: client.cuit,
        organization: client.name,
        alias,
      });
      const credential = await saveCredentialDraft({
        studioId: studio.id,
        clientId: client.id,
        cuit: client.cuit,
        alias,
        environment,
        privateKeyEnc: encryptSecret(material.privateKeyPem),
        csrPem: material.csrPem,
      });
      return Response.json({ credential, csrPem: material.csrPem });
    }

    if (body.action === "certificate") {
      const current = await getCredential(studio.id, client.id, environment);
      if (!current) return Response.json({ error: "Primero generá el pedido CSR." }, { status: 400 });
      const certPem = normalizeCertificatePem(body.certificate ?? "");
      const privateKeyPem = decryptSecret(current.private_key_enc);
      if (!certificateMatchesKey(certPem, privateKeyPem)) {
        return Response.json({ error: "Ese certificado no corresponde a la clave generada en Cuentiva." }, { status: 400 });
      }
      const certCuit = certificateCuit(certPem);
      if (certCuit && certCuit !== cuitDigits(client.cuit)) {
        return Response.json({ error: "El certificado es de otro CUIT." }, { status: 400 });
      }
      if (certificateExpired(certPem)) {
        return Response.json({ error: "Ese certificado está vencido o todavía no es válido." }, { status: 400 });
      }
      const puntoVenta = Number(body.puntoVenta);
      const credential = await saveCertificate({
        studioId: studio.id,
        clientId: client.id,
        environment,
        certPem,
        certExpiresAt: certificateValidity(certPem).notAfter,
        puntoVenta: Number.isInteger(puntoVenta) && puntoVenta > 0 ? puntoVenta : null,
      });
      return Response.json({ credential });
    }

    if (body.action === "punto-venta") {
      const puntoVenta = Number(body.puntoVenta);
      if (!Number.isInteger(puntoVenta) || puntoVenta < 1) {
        return Response.json({ error: "El punto de venta tiene que ser un número mayor a 0." }, { status: 400 });
      }
      const credential = await savePuntoVenta(studio.id, client.id, environment, puntoVenta);
      if (!credential) return Response.json({ error: "Primero generá el pedido CSR." }, { status: 400 });
      return Response.json({ credential });
    }

    if (body.action === "test") {
      const session = await ticketForClient(studio.id, client.id);
      const last = await lastAuthorizedNumber({
        environment: session.environment,
        ticket: session.ticket,
        cuit: session.cuit,
        puntoVenta: session.puntoVenta,
        cbteTipo: 11,
      });
      return Response.json({ ok: true, lastFacturaC: last, environment: session.environment });
    }

    return Response.json({ error: "Acción no reconocida." }, { status: 400 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "No pude completar el trámite con ARCA." },
      { status: 400 },
    );
  }
}
