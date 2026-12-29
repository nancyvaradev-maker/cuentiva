import assert from "node:assert/strict";
import { describe, it } from "node:test";
import forge from "node-forge";

import {
  certificateExpired,
  certificateMatchesKey,
  createArcaKeyAndCsr,
} from "./certs.ts";
import { validateInvoiceInput } from "./invoice-validate.ts";
import { invoiceAmounts, parseAmount } from "./money.ts";
import { invoiceQrUrl } from "./qr.ts";
import { decryptSecret, encryptSecret } from "./secrets.ts";
import { parseAuthorizeResponse, parseConsultResponse } from "./wsfe.ts";
import { mapVepStatus } from "../vep-status.ts";
import { localLoginAllowed } from "../auth-local.ts";

function selfSigned(notAfter: Date) {
  const keys = forge.pki.rsa.generateKeyPair(1024);
  const cert = forge.pki.createCertificate();
  cert.publicKey = keys.publicKey;
  cert.serialNumber = "01";
  cert.validity.notBefore = new Date(Date.now() - 60_000);
  cert.validity.notAfter = notAfter;
  cert.setSubject([{ name: "commonName", value: "cuentiva-test" }]);
  cert.setIssuer([{ name: "commonName", value: "cuentiva-test" }]);
  cert.sign(keys.privateKey);
  return {
    certPem: forge.pki.certificateToPem(cert),
    privateKeyPem: forge.pki.privateKeyToPem(keys.privateKey),
  };
}

describe("importes de factura", () => {
  it("calcula IVA 21% en centavos", () => {
    assert.deepEqual(invoiceAmounts({ cbteTipo: 6, neto: 100, ivaRate: 0.21 }), {
      impNeto: 100,
      impIva: 21,
      impTotal: 121,
    });
  });

  it("en factura C el total coincide con el neto", () => {
    assert.deepEqual(invoiceAmounts({ cbteTipo: 11, neto: 150.5, ivaRate: 0.21 }), {
      impNeto: 150.5,
      impIva: 0,
      impTotal: 150.5,
    });
  });

  it("rechaza importes vacíos o no positivos", () => {
    assert.equal(parseAmount(""), null);
    assert.equal(parseAmount("0"), null);
  });
});

describe("validación de factura", () => {
  it("pide CUIT o documento del receptor", () => {
    const result = validateInvoiceInput({
      clientId: "cli_1",
      cbteTipo: 11,
      docTipo: 80,
      docNro: "123",
      condicionIvaReceptor: 5,
      neto: "100",
    });
    assert.equal(result.ok, false);
  });

  it("acepta factura C de homologación", () => {
    const result = validateInvoiceInput({
      clientId: "cli_1",
      cbteTipo: 11,
      concepto: 2,
      docTipo: 80,
      docNro: "20123456789",
      condicionIvaReceptor: 5,
      neto: "1000",
    });
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.value.impTotal, 1000);
      assert.equal(result.value.impIva, 0);
    }
  });
});

describe("respuestas WSFE", () => {
  it("lee un CAE autorizado", () => {
    const xml = `<FECAESolicitarResult><Resultado>A</Resultado><CbteDesde>12</CbteDesde><CAE>70417054367476</CAE><CAEFchVto>20261231</CAEFchVto></FECAESolicitarResult>`;
    const auth = parseAuthorizeResponse(xml, 12);
    assert.equal(auth.cae, "70417054367476");
    assert.equal(auth.cbteNro, 12);
  });

  it("distingue un rechazo con observación", () => {
    const xml = `<FECAESolicitarResult><Resultado>R</Resultado><Obs><Msg>Campo Condición Frente al IVA del receptor es obligatorio</Msg></Obs><CAE/><CAEFchVto/></FECAESolicitarResult>`;
    assert.throws(() => parseAuthorizeResponse(xml, 1), /Condición Frente al IVA/);
  });

  it("consulta un comprobante existente", () => {
    const xml = `<ResultGet><CbteDesde>8</CbteDesde><CodAutorizacion>70417054367476</CodAutorizacion><FchVto>20261231</FchVto><ImpTotal>121.00</ImpTotal><Resultado>A</Resultado></ResultGet>`;
    const consulted = parseConsultResponse(xml);
    assert.equal(consulted.found, true);
    assert.equal(consulted.cae, "70417054367476");
  });
});

describe("certificados y secretos", () => {
  it("acepta un certificado vigente que coincide con la clave", () => {
    const material = selfSigned(new Date(Date.now() + 86_400_000));
    assert.equal(certificateMatchesKey(material.certPem, material.privateKeyPem), true);
    assert.equal(certificateExpired(material.certPem), false);
  });

  it("marca vencido un certificado pasado", () => {
    const material = selfSigned(new Date(Date.now() - 86_400_000));
    assert.equal(certificateExpired(material.certPem), true);
  });

  it("cifra y descifra sin exponer el texto", () => {
    const encrypted = encryptSecret("ticket-de-prueba");
    assert.equal(encrypted.includes("ticket-de-prueba"), false);
    assert.equal(decryptSecret(encrypted), "ticket-de-prueba");
  });

  it("genera un CSR con CUIT", () => {
    const material = createArcaKeyAndCsr({ cuit: "20123456789", organization: "Estudio", alias: "cuentiva" });
    assert.match(material.csrPem, /BEGIN CERTIFICATE REQUEST/);
    assert.equal(material.privateKeyPem.includes("BEGIN"), true);
  });
});

describe("QR y VEP", () => {
  it("arma la URL oficial del QR", () => {
    const url = invoiceQrUrl({
      fecha: "20261228",
      cuit: "20123456789",
      puntoVenta: 1,
      cbteTipo: 11,
      cbteNro: 3,
      importe: 100,
      docTipo: 80,
      docNro: "20987654321",
      cae: "70417054367476",
    });
    assert.match(url, /^https:\/\/www\.arca\.gob\.ar\/fe\/qr\/\?p=/);
    const payload = JSON.parse(Buffer.from(url.split("p=")[1], "base64").toString("utf8")) as { tipoCodAut: string };
    assert.equal(payload.tipoCodAut, "E");
  });

  it("no presenta un pago manual como confirmado por ARCA", () => {
    assert.equal(mapVepStatus("paid"), "payment_informed");
    assert.equal(mapVepStatus("ready"), "prepared");
    assert.equal(mapVepStatus("generated"), "generated_externally");
  });
});

describe("login local", () => {
  it("queda habilitado fuera de producción", () => {
    assert.equal(localLoginAllowed(), process.env.NODE_ENV !== "production");
  });
});
