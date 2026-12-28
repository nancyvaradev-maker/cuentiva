export type ArcaEnvironment = "homo" | "prod";

export function arcaEnvironment(): ArcaEnvironment {
  return process.env.ARCA_ENV === "prod" ? "prod" : "homo";
}

export function arcaEndpoints(environment: ArcaEnvironment = arcaEnvironment()) {
  if (environment === "prod") {
    return {
      environment,
      wsaa: "https://wsaa.afip.gov.ar/ws/services/LoginCms",
      wsfe: "https://servicios1.afip.gov.ar/wsfev1/service.asmx",
      wsaaDn: "cn=wsaa,o=afip,c=ar,serialNumber=CUIT 33693450239",
    };
  }

  return {
    environment,
    wsaa: "https://wsaahomo.afip.gov.ar/ws/services/LoginCms",
    wsfe: "https://wswhomo.afip.gov.ar/wsfev1/service.asmx",
    wsaaDn: "cn=wsaahomo,o=afip,c=ar,serialNumber=CUIT 33693450239",
  };
}

export function cuitDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function todayArca(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date())
    .replaceAll("-", "");
}

export function currentPeriodAr(): string {
  return todayArca().slice(0, 6);
}

export function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function xmlTag(xml: string, tag: string): string | null {
  const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match?.[1]?.trim() ?? null;
}

export function xmlTags(xml: string, tag: string): string[] {
  return [...xml.matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "gi"))].map((match) => match[1].trim());
}

export function decodeXml(value: string): string {
  return value
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");
}
