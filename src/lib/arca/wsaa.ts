import { arcaEndpoints, decodeXml, escapeXml, xmlTag, type ArcaEnvironment } from "@/lib/arca/env";
import { signTra } from "@/lib/arca/certs";

export type AccessTicket = {
  token: string;
  sign: string;
  expiresAt: Date;
};

function arcaTimestamp(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${read("year")}-${read("month")}-${read("day")}T${read("hour")}:${read("minute")}:${read("second")}-03:00`;
}

function loginTicketRequest(service: string, environment: ArcaEnvironment): string {
  const now = Date.now();
  const endpoints = arcaEndpoints(environment);
  return `<?xml version="1.0" encoding="UTF-8"?>
<loginTicketRequest version="1.0">
  <header>
    <destination>${endpoints.wsaaDn}</destination>
    <uniqueId>${Math.floor(now / 1000)}</uniqueId>
    <generationTime>${arcaTimestamp(new Date(now - 10 * 60 * 1000))}</generationTime>
    <expirationTime>${arcaTimestamp(new Date(now + 10 * 60 * 1000))}</expirationTime>
  </header>
  <service>${service}</service>
</loginTicketRequest>`;
}

export async function requestAccessTicket(input: {
  certPem: string;
  privateKeyPem: string;
  service: string;
  environment: ArcaEnvironment;
}): Promise<AccessTicket> {
  const endpoints = arcaEndpoints(input.environment);
  const cms = signTra(loginTicketRequest(input.service, input.environment), input.certPem, input.privateKeyPem);
  const envelope = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:wsaa="http://wsaa.view.sua.dvadac.desein.afip.gov">
  <soapenv:Header/>
  <soapenv:Body>
    <wsaa:loginCms>
      <wsaa:in0>${escapeXml(cms)}</wsaa:in0>
    </wsaa:loginCms>
  </soapenv:Body>
</soapenv:Envelope>`;

  const response = await fetch(endpoints.wsaa, {
    method: "POST",
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
      SOAPAction: "",
    },
    body: envelope,
  });
  const xml = await response.text();
  const fault = xmlTag(xml, "faultstring") ?? xmlTag(xml, "faultcode");
  if (!response.ok || fault) {
    throw new Error(fault || "ARCA no devolvió el ticket de acceso.");
  }

  const encoded = xmlTag(xml, "loginCmsReturn");
  if (!encoded) throw new Error("ARCA no devolvió el ticket de acceso.");
  const ticketXml = decodeXml(encoded);
  const token = xmlTag(ticketXml, "token");
  const sign = xmlTag(ticketXml, "sign");
  const expiration = xmlTag(ticketXml, "expirationTime");
  if (!token || !sign || !expiration) throw new Error("El ticket de ARCA vino incompleto.");

  return { token, sign, expiresAt: new Date(expiration) };
}
