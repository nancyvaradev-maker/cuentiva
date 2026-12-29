import { certificateExpired } from "@/lib/arca/certs";
import { arcaEnvironment, type ArcaEnvironment } from "@/lib/arca/env";
import { decryptSecret } from "@/lib/arca/secrets";
import { requestAccessTicket, type AccessTicket } from "@/lib/arca/wsaa";
import { getCredential, getTicket, saveTicket } from "@/lib/billing-store";

export async function ticketForClient(studioId: string, clientId: string, service = "wsfe"): Promise<{
  environment: ArcaEnvironment;
  cuit: string;
  puntoVenta: number;
  ticket: AccessTicket;
  credentialId: string;
}> {
  const environment = arcaEnvironment();
  const credential = await getCredential(studioId, clientId, environment);
  if (!credential?.cert_pem || credential.status !== "ready") {
    throw new Error("Primero cargá el certificado de ARCA de este cliente.");
  }
  if (!credential.punto_venta) {
    throw new Error("Indicá el punto de venta habilitado para webservices.");
  }
  if (certificateExpired(credential.cert_pem)) {
    throw new Error("El certificado de este cliente está vencido o todavía no es válido.");
  }

  const cached = await getTicket(credential.id, service);
  if (cached) {
    return {
      environment,
      cuit: credential.cuit,
      puntoVenta: credential.punto_venta,
      ticket: cached,
      credentialId: credential.id,
    };
  }

  const ticket = await requestAccessTicket({
    certPem: credential.cert_pem,
    privateKeyPem: decryptSecret(credential.private_key_enc),
    service,
    environment,
  });
  await saveTicket(credential.id, service, ticket);
  return {
    environment,
    cuit: credential.cuit,
    puntoVenta: credential.punto_venta,
    ticket,
    credentialId: credential.id,
  };
}
