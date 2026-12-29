export function invoiceQrUrl(input: {
  fecha: string;
  cuit: string;
  puntoVenta: number;
  cbteTipo: number;
  cbteNro: number;
  importe: number;
  docTipo: number;
  docNro: string;
  cae: string;
}): string {
  const fecha =
    input.fecha.length === 8
      ? `${input.fecha.slice(0, 4)}-${input.fecha.slice(4, 6)}-${input.fecha.slice(6, 8)}`
      : input.fecha;
  const payload: Record<string, string | number> = {
    ver: 1,
    fecha,
    cuit: Number(input.cuit.replace(/\D/g, "")),
    ptoVta: input.puntoVenta,
    tipoCmp: input.cbteTipo,
    nroCmp: input.cbteNro,
    importe: input.importe,
    moneda: "PES",
    ctz: 1,
    tipoCodAut: "E",
    codAut: Number(input.cae),
  };
  if (input.docTipo !== 99) {
    payload.tipoDocRec = input.docTipo;
    payload.nroDocRec = Number(input.docNro.replace(/\D/g, "") || "0");
  }
  return `https://www.arca.gob.ar/fe/qr/?p=${Buffer.from(JSON.stringify(payload), "utf8").toString("base64")}`;
}
