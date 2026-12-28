import { arcaEndpoints, cuitDigits, escapeXml, xmlTag, xmlTags, type ArcaEnvironment } from "@/lib/arca/env";
import type { AccessTicket } from "@/lib/arca/wsaa";

export type WsfeDummy = {
  appServer: string;
  dbServer: string;
  authServer: string;
};

export type InvoiceRequest = {
  puntoVenta: number;
  cbteTipo: number;
  concepto: number;
  docTipo: number;
  docNro: string;
  fecha: string;
  impNeto: number;
  impIva: number;
  impTotal: number;
  ivaId: number | null;
  condicionIvaReceptor: number;
  cbteNro: number;
};

export type InvoiceAuth = {
  cae: string;
  caeVto: string;
  cbteNro: number;
  resultado: string;
  observaciones: string | null;
};

async function soap(environment: ArcaEnvironment, action: string, body: string): Promise<string> {
  const response = await fetch(arcaEndpoints(environment).wsfe, {
    method: "POST",
    headers: {
      "Content-Type": "text/xml; charset=utf-8",
      SOAPAction: `http://ar.gov.afip.dif.FEV1/${action}`,
    },
    body,
  });
  const xml = await response.text();
  const fault = xmlTag(xml, "faultstring");
  if (!response.ok || fault) {
    throw new Error(fault || "El webservice de factura electrónica no respondió.");
  }
  return xml;
}

function authXml(ticket: AccessTicket, cuit: string): string {
  return `<ar:Auth>
      <ar:Token>${escapeXml(ticket.token)}</ar:Token>
      <ar:Sign>${escapeXml(ticket.sign)}</ar:Sign>
      <ar:Cuit>${cuitDigits(cuit)}</ar:Cuit>
    </ar:Auth>`;
}

function serviceErrors(xml: string): string | null {
  const errors = xmlTags(xml, "Err")
    .map((block) => {
      const code = xmlTag(block, "Code");
      const msg = xmlTag(block, "Msg");
      return [code, msg].filter(Boolean).join(" ");
    })
    .filter(Boolean);
  return errors.length ? errors.join(" · ") : null;
}

export async function pingWsfe(environment: ArcaEnvironment): Promise<WsfeDummy> {
  const xml = await soap(
    environment,
    "FEDummy",
    `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ar="http://ar.gov.afip.dif.FEV1/">
  <soapenv:Header/>
  <soapenv:Body>
    <ar:FEDummy/>
  </soapenv:Body>
</soapenv:Envelope>`,
  );

  return {
    appServer: xmlTag(xml, "AppServer") ?? "?",
    dbServer: xmlTag(xml, "DbServer") ?? "?",
    authServer: xmlTag(xml, "AuthServer") ?? "?",
  };
}

export async function lastAuthorizedNumber(input: {
  environment: ArcaEnvironment;
  ticket: AccessTicket;
  cuit: string;
  puntoVenta: number;
  cbteTipo: number;
}): Promise<number> {
  const xml = await soap(
    input.environment,
    "FECompUltimoAutorizado",
    `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ar="http://ar.gov.afip.dif.FEV1/">
  <soapenv:Header/>
  <soapenv:Body>
    <ar:FECompUltimoAutorizado>
      ${authXml(input.ticket, input.cuit)}
      <ar:PtoVta>${input.puntoVenta}</ar:PtoVta>
      <ar:CbteTipo>${input.cbteTipo}</ar:CbteTipo>
    </ar:FECompUltimoAutorizado>
  </soapenv:Body>
</soapenv:Envelope>`,
  );

  const error = serviceErrors(xml);
  if (error) throw new Error(error);
  return Number(xmlTag(xml, "CbteNro") ?? "0");
}

export async function authorizeInvoice(input: {
  environment: ArcaEnvironment;
  ticket: AccessTicket;
  cuit: string;
  invoice: InvoiceRequest;
}): Promise<InvoiceAuth> {
  const invoice = input.invoice;
  const dates =
    invoice.concepto === 1
      ? ""
      : `<ar:FchServDesde>${invoice.fecha}</ar:FchServDesde>
      <ar:FchServHasta>${invoice.fecha}</ar:FchServHasta>
      <ar:FchVtoPago>${invoice.fecha}</ar:FchVtoPago>`;
  const iva =
    invoice.cbteTipo === 11 || !invoice.ivaId
      ? ""
      : `<ar:Iva>
        <ar:AlicIva>
          <ar:Id>${invoice.ivaId}</ar:Id>
          <ar:BaseImp>${invoice.impNeto.toFixed(2)}</ar:BaseImp>
          <ar:Importe>${invoice.impIva.toFixed(2)}</ar:Importe>
        </ar:AlicIva>
      </ar:Iva>`;

  const xml = await soap(
    input.environment,
    "FECAESolicitar",
    `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ar="http://ar.gov.afip.dif.FEV1/">
  <soapenv:Header/>
  <soapenv:Body>
    <ar:FECAESolicitar>
      ${authXml(input.ticket, input.cuit)}
      <ar:FeCAEReq>
        <ar:FeCabReq>
          <ar:CantReg>1</ar:CantReg>
          <ar:PtoVta>${invoice.puntoVenta}</ar:PtoVta>
          <ar:CbteTipo>${invoice.cbteTipo}</ar:CbteTipo>
        </ar:FeCabReq>
        <ar:FeDetReq>
          <ar:FECAEDetRequest>
            <ar:Concepto>${invoice.concepto}</ar:Concepto>
            <ar:DocTipo>${invoice.docTipo}</ar:DocTipo>
            <ar:DocNro>${invoice.docNro}</ar:DocNro>
            <ar:CbteDesde>${invoice.cbteNro}</ar:CbteDesde>
            <ar:CbteHasta>${invoice.cbteNro}</ar:CbteHasta>
            <ar:CbteFch>${invoice.fecha}</ar:CbteFch>
            <ar:ImpTotal>${invoice.impTotal.toFixed(2)}</ar:ImpTotal>
            <ar:ImpTotConc>0.00</ar:ImpTotConc>
            <ar:ImpNeto>${invoice.impNeto.toFixed(2)}</ar:ImpNeto>
            <ar:ImpOpEx>0.00</ar:ImpOpEx>
            <ar:ImpTrib>0.00</ar:ImpTrib>
            <ar:ImpIVA>${invoice.impIva.toFixed(2)}</ar:ImpIVA>
            ${dates}
            <ar:MonId>PES</ar:MonId>
            <ar:MonCotiz>1</ar:MonCotiz>
            <ar:CondicionIVAReceptorId>${invoice.condicionIvaReceptor}</ar:CondicionIVAReceptorId>
            ${iva}
          </ar:FECAEDetRequest>
        </ar:FeDetReq>
      </ar:FeCAEReq>
    </ar:FECAESolicitar>
  </soapenv:Body>
</soapenv:Envelope>`,
  );

  const error = serviceErrors(xml);
  const resultado = xmlTag(xml, "Resultado") ?? "";
  const cae = xmlTag(xml, "CAE");
  const caeVto = xmlTag(xml, "CAEFchVto");
  const observations = xmlTags(xml, "Obs")
    .map((block) => xmlTag(block, "Msg"))
    .filter(Boolean)
    .join(" · ");

  if (error || resultado === "R" || !cae || !caeVto) {
    throw new Error(error || observations || "ARCA rechazó el comprobante.");
  }

  return {
    cae,
    caeVto,
    cbteNro: Number(xmlTag(xml, "CbteDesde") ?? invoice.cbteNro),
    resultado,
    observaciones: observations || null,
  };
}
