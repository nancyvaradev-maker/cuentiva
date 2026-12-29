import forge from "node-forge";

import { cuitDigits } from "@/lib/arca/env";

function cleanDn(value: string): string {
  return value.replace(/[^\p{L}\p{N} ._-]/gu, " ").replace(/\s+/g, " ").trim() || "Cuentiva";
}

export function createArcaKeyAndCsr(input: { cuit: string; organization: string; alias: string }) {
  const keys = forge.pki.rsa.generateKeyPair({ bits: 2048, e: 0x10001 });
  const csr = forge.pki.createCertificationRequest();
  csr.publicKey = keys.publicKey;
  csr.setSubject([
    { name: "countryName", value: "AR" },
    { name: "organizationName", value: cleanDn(input.organization) },
    { name: "commonName", value: cleanDn(input.alias) },
    { name: "serialNumber", value: `CUIT ${cuitDigits(input.cuit)}` },
  ]);
  csr.sign(keys.privateKey, forge.md.sha256.create());

  return {
    privateKeyPem: forge.pki.privateKeyToPem(keys.privateKey),
    csrPem: forge.pki.certificationRequestToPem(csr),
  };
}

export function normalizeCertificatePem(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes("BEGIN CERTIFICATE REQUEST")) {
    throw new Error("Eso es el pedido CSR. Pegá el certificado que devolvió ARCA.");
  }
  if (trimmed.includes("BEGIN CERTIFICATE")) return trimmed;
  const body = trimmed.replace(/\s+/g, "");
  if (!body) throw new Error("Pegá el certificado de ARCA.");
  const lines = body.match(/.{1,64}/g) ?? [];
  return `-----BEGIN CERTIFICATE-----\n${lines.join("\n")}\n-----END CERTIFICATE-----`;
}

export function certificateMatchesKey(certPem: string, privateKeyPem: string): boolean {
  const certificate = forge.pki.certificateFromPem(certPem);
  const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
  const publicKey = certificate.publicKey as forge.pki.rsa.PublicKey;
  return publicKey.n.compareTo(privateKey.n) === 0 && publicKey.e.compareTo(privateKey.e) === 0;
}

export function certificateValidity(certPem: string): { notBefore: Date; notAfter: Date } {
  const certificate = forge.pki.certificateFromPem(certPem);
  return {
    notBefore: certificate.validity.notBefore,
    notAfter: certificate.validity.notAfter,
  };
}

export function certificateExpired(certPem: string, now = new Date()): boolean {
  const { notBefore, notAfter } = certificateValidity(certPem);
  return now < notBefore || now > notAfter;
}

export function certificateCuit(certPem: string): string | null {
  const certificate = forge.pki.certificateFromPem(certPem);
  const field = certificate.subject.getField("serialNumber");
  const value = typeof field?.value === "string" ? field.value : "";
  const match = value.match(/CUIT\s+(\d{11})/i);
  return match?.[1] ?? null;
}

export function signTra(xml: string, certPem: string, privateKeyPem: string): string {
  const certificate = forge.pki.certificateFromPem(certPem);
  const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(xml, "utf8");
  p7.addCertificate(certificate);
  p7.addSigner({
    key: privateKey,
    certificate,
    digestAlgorithm: forge.pki.oids.sha1,
    authenticatedAttributes: [
      { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
      { type: forge.pki.oids.messageDigest },
      { type: forge.pki.oids.signingTime, value: new Date().toISOString() },
    ],
  });
  p7.sign();
  return forge.util.encode64(forge.asn1.toDer(p7.toAsn1()).getBytes());
}
